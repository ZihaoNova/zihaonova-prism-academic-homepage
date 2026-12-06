import { parse } from 'smol-toml';

export const KNOWN_REVIEW_JOURNALS = {
  '0034-4257': {
    name: 'Remote Sensing of Environment',
    short_name: 'RSE',
    publisher: 'Elsevier',
    indexing: 'SCI',
    en: { category: 'Remote Sensing', field: 'Satellite Earth observation & terrestrial monitoring' },
    zh: { category: '遥感', field: '卫星对地观测与陆表生态遥感' },
  },
  '1569-8432': {
    name: 'International Journal of Applied Earth Observation and Geoinformation',
    short_name: 'JAG',
    publisher: 'Elsevier',
    indexing: 'SCI',
    en: { category: 'Remote Sensing', field: 'Earth observation, spatial analysis & geoinformatics' },
    zh: { category: '遥感', field: '对地观测、空间分析与地理信息科学' },
  },
  '0341-8162': {
    name: 'CATENA',
    publisher: 'Elsevier',
    indexing: 'SCI',
    en: { category: 'Geosciences', field: 'Landscape evolution, soil & geo-ecology' },
    zh: { category: '地球科学', field: '景观演变、土壤与地生态过程' },
  },
  '2212-0955': {
    name: 'Urban Climate',
    publisher: 'Elsevier',
    indexing: 'SCI',
    en: { category: 'Geosciences', field: 'Urban climatology & thermal remote sensing' },
    zh: { category: '地球科学', field: '城市气候、热环境与遥感监测' },
  },
  '1866-3516': {
    name: 'Earth System Science Data',
    short_name: 'ESSD',
    publisher: 'Copernicus Publications',
    indexing: 'SCI',
    en: { category: 'Geosciences', field: 'Earth system reference datasets & open scientific data' },
    zh: { category: '地球科学', field: '地球系统权威观测数据集与开放科学数据' },
  },
  '0168-1923': {
    name: 'Agricultural and Forest Meteorology',
    short_name: 'AFM',
    publisher: 'Elsevier',
    indexing: 'SCI',
    en: { category: 'Forestry', field: 'Forest meteorology, canopy & carbon fluxes' },
    zh: { category: '林学', field: '农林气象、冠层过程与碳水通量' },
  },
  '1470-160X': {
    name: 'Ecological Indicators',
    publisher: 'Elsevier',
    indexing: 'SCI',
    en: { category: 'Environment', field: 'Ecosystem monitoring, carbon & attribution' },
    zh: { category: '环境', field: '生态系统监测、碳指标与归因' },
  },
  '2949-7906': {
    name: 'Cell Reports Sustainability',
    publisher: 'Cell Press',
    indexing: 'SCI',
    en: { category: 'Environment', field: 'Interdisciplinary sustainability & Earth systems' },
    zh: { category: '环境', field: '交叉学科可持续发展与地球系统' },
  },
  '0301-4797': {
    name: 'Journal of Environmental Management',
    short_name: 'JEM',
    publisher: 'Elsevier',
    indexing: 'SCI',
    en: { category: 'Environment', field: 'Land management & ecological restoration' },
    zh: { category: '环境', field: '土地管理、生态修复与环境决策' },
  },
  '0959-6526': {
    name: 'Journal of Cleaner Production',
    short_name: 'JCP',
    publisher: 'Elsevier',
    indexing: 'SCI',
    en: { category: 'Environment', field: 'Environmental sustainability & carbon accounting' },
    zh: { category: '环境', field: '环境可持续性与碳核算系统分析' },
  },
};

export function normalizeIssn(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/^issn:/i, '').toUpperCase();
}

export function extractOrcidPeerReviewGroups(orcidJson) {
  const groups = Array.isArray(orcidJson?.group) ? orcidJson.group : [];
  const results = [];

  for (const group of groups) {
    const extIds = group?.['external-ids']?.['external-id'] || [];
    const issnRaw =
      extIds.find((id) => typeof id?.['external-id-value'] === 'string' && /issn:/i.test(id['external-id-value']))?.[
        'external-id-value'
      ] || '';
    const subGroups = Array.isArray(group?.['peer-review-group']) ? group['peer-review-group'] : [];
    let reviewCount = 0;
    let conveningOrg = '';

    for (const sub of subGroups) {
      const summaries = Array.isArray(sub?.['peer-review-summary']) ? sub['peer-review-summary'] : [];
      reviewCount += summaries.length;
      if (!conveningOrg && summaries[0]?.['convening-organization']?.name) {
        conveningOrg = summaries[0]['convening-organization'].name;
      }
    }

    const issn = normalizeIssn(issnRaw || subGroups[0]?.['peer-review-summary']?.[0]?.['review-group-id'] || '');
    if (issn && reviewCount > 0) {
      results.push({ issn, reviewCount, conveningOrg });
    }
  }

  return results;
}

export function formatReviewCountLabel(count, locale) {
  if (locale === 'zh') {
    return `审稿 ${count} 篇`;
  }
  return count === 1 ? '1 review' : `${count} reviews`;
}

function tomlString(value) {
  return JSON.stringify(String(value));
}

/**
 * Merges synced ORCID journal review counts into a locale's existing review_service block,
 * preserving manual descriptions/categories while updating counts and appending newly verified journals.
 */
export function mergeReviewServiceWithOrcid({
  reviewService,
  orcidGroups,
  locale = 'en',
  resolvedByIssn = {},
}) {
  const existingJournals = Array.isArray(reviewService?.journals) ? reviewService.journals : [];
  const byName = new Map(
    existingJournals.map((journal, index) => [String(journal.name || '').trim().toLowerCase(), index]),
  );

  const updatedJournals = existingJournals.map((journal) => ({ ...journal }));
  let matchedTotalReviews = 0;

  for (const group of orcidGroups) {
    matchedTotalReviews += group.reviewCount;
    const known = KNOWN_REVIEW_JOURNALS[group.issn];
    const resolved = resolvedByIssn[group.issn];
    const journalName = known?.name || resolved?.display_name || `ISSN ${group.issn}`;
    const existingIndex = byName.get(journalName.trim().toLowerCase());
    const localizedReviews = formatReviewCountLabel(group.reviewCount, locale);

    if (existingIndex !== undefined) {
      updatedJournals[existingIndex] = {
        ...updatedJournals[existingIndex],
        reviews: localizedReviews,
      };
    } else {
      const localeMeta = known?.[locale] || known?.en;
      const newEntry = {
        name: journalName,
        ...(known?.short_name ? { short_name: known.short_name } : {}),
        category: localeMeta?.category || (locale === 'zh' ? '地球科学' : 'Geosciences'),
        field: localeMeta?.field || (locale === 'zh' ? '国际 SCI 期刊同行评议' : 'Peer-reviewed international journal'),
        indexing: known?.indexing || 'SCI',
        publisher: known?.publisher || resolved?.host_organization_name || group.conveningOrg || 'International Publisher',
        reviews: localizedReviews,
      };
      updatedJournals.push(newEntry);
    }
  }

  const journalCount = updatedJournals.length;
  const totalReviews = matchedTotalReviews > 0 ? matchedTotalReviews : journalCount;
  const nextVerifyLabel =
    locale === 'zh'
      ? `ORCID 审稿记录 (${totalReviews} 篇 / ${journalCount} 刊)`
      : `ORCID Record (${totalReviews} / ${journalCount})`;

  let nextSummary = reviewService?.summary || '';
  if (locale === 'zh') {
    nextSummary = nextSummary.replace(
      /已完成\s*\d+\s*本国际\s*SCI\s*期刊共\s*\d+\s*篇/,
      `已完成 ${journalCount} 本国际 SCI 期刊共 ${totalReviews} 篇`,
    );
  } else {
    nextSummary = nextSummary.replace(
      /\d+\s+verified manuscript reviews across\s+\d+/,
      `${totalReviews} verified manuscript reviews across ${journalCount}`,
    );
  }

  return {
    ...reviewService,
    summary: nextSummary,
    verify_label: nextVerifyLabel,
    journals: updatedJournals,
  };
}

export function formatReviewServiceToml(reviewService) {
  const lines = ['[review_service]'];
  if (reviewService.title) lines.push(`title = ${tomlString(reviewService.title)}`);
  if (reviewService.role) lines.push(`role = ${tomlString(reviewService.role)}`);
  if (reviewService.date) lines.push(`date = ${tomlString(reviewService.date)}`);
  if (reviewService.summary) lines.push(`summary = ${tomlString(reviewService.summary)}`);
  if (reviewService.verify_label) lines.push(`verify_label = ${tomlString(reviewService.verify_label)}`);
  if (reviewService.verify_url) lines.push(`verify_url = ${tomlString(reviewService.verify_url)}`);

  for (const journal of reviewService.journals || []) {
    lines.push('');
    lines.push('[[review_service.journals]]');
    lines.push(`name = ${tomlString(journal.name)}`);
    if (journal.short_name) lines.push(`short_name = ${tomlString(journal.short_name)}`);
    lines.push(`category = ${tomlString(journal.category)}`);
    if (journal.field) lines.push(`field = ${tomlString(journal.field)}`);
    if (journal.indexing) lines.push(`indexing = ${tomlString(journal.indexing)}`);
    if (journal.publisher) lines.push(`publisher = ${tomlString(journal.publisher)}`);
    if (journal.reviews) lines.push(`reviews = ${tomlString(journal.reviews)}`);
    if (journal.role) lines.push(`role = ${tomlString(journal.role)}`);
  }

  return lines.join('\n');
}

export function updateServicesTomlFile(rawToml, orcidGroups, locale = 'en', resolvedByIssn = {}) {
  const parsed = parse(rawToml);
  const updatedReviewService = mergeReviewServiceWithOrcid({
    reviewService: parsed.review_service || {},
    orcidGroups,
    locale,
    resolvedByIssn,
  });

  const block = formatReviewServiceToml(updatedReviewService);
  const startMatch = rawToml.match(/^\[review_service\]/m);
  const endMatch = rawToml.match(/^\[workflows\]/m);
  if (!startMatch || startMatch.index === undefined) {
    throw new Error('Could not locate [review_service] section in services.toml');
  }

  const before = rawToml.slice(0, startMatch.index).trimEnd();
  const after = endMatch && endMatch.index !== undefined ? rawToml.slice(endMatch.index) : '';
  return `${before}\n\n${block}\n\n${after}`.replace(/\n{3,}/g, '\n\n');
}
