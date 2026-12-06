import bibtexParse from 'bibtex-parse-js';

const PREPRINT_DOI_PREFIXES = [
  '10.2139/ssrn.',
  '10.48550/arxiv.',
  '10.1101/',
  '10.21203/',
  '10.20944/preprints',
  '10.31219/osf.io',
  '10.22541/au.',
  '10.5194/egusphere',
];

const REJECTED_OPENALEX_TYPES = new Set([
  'preprint',
  'dataset',
  'dissertation',
  'erratum',
  'paratext',
  'peer-review',
  'supplementary-materials',
]);

const KEY_STOPWORDS = new Set([
  'a', 'an', 'the', 'of', 'in', 'on', 'for', 'to', 'and', 'with', 'from', 'by', 'at', 'as', 'into', 'via', 'based', 'using',
]);

/**
 * Normalizes a DOI or DOI URL to lowercase canonical `10.xxxx/...` form.
 */
export function normalizeDoi(doi) {
  if (!doi || typeof doi !== 'string') return '';
  return doi
    .trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '')
    .trim()
    .toLowerCase();
}

/**
 * Normalizes a publication title for duplicate detection.
 */
export function normalizeTitle(title) {
  if (!title || typeof title !== 'string') return '';
  return title
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\[a-zA-Z]+\{([^}]*)\}/g, '$1')
    .replace(/[{}]/g, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
    .trim();
}

/**
 * Returns true if the DOI belongs to a known preprint server.
 */
export function isPreprintDoi(doi) {
  const normalized = normalizeDoi(doi);
  if (!normalized) return false;
  return PREPRINT_DOI_PREFIXES.some((prefix) => normalized.startsWith(prefix));
}

/**
 * Extracts normalized DOIs and titles already present in publications.bib.
 */
export function extractExistingBibKeysAndIds(bibtexContent) {
  const dois = new Set();
  const titles = new Set();
  if (!bibtexContent || !bibtexContent.trim()) {
    return { dois, titles };
  }

  const parsed = bibtexParse.toJSON(bibtexContent);
  for (const entry of parsed) {
    const tags = entry.entryTags || {};
    const doi = normalizeDoi(tags.doi);
    if (doi) dois.add(doi);
    const title = normalizeTitle(tags.title);
    if (title) titles.add(title);
  }
  return { dois, titles };
}

function extractOrcidGroupDois(group) {
  const extIds = group?.['external-ids']?.['external-id'] || [];
  const summaryExtIds = (group?.['work-summary'] || []).flatMap(
    (summary) => summary?.['external-ids']?.['external-id'] || [],
  );
  const all = [...extIds, ...summaryExtIds];
  const seen = new Set();
  const dois = [];

  for (const item of all) {
    if (item?.['external-id-type'] !== 'doi') continue;
    const normalized = normalizeDoi(item['external-id-value']);
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    dois.push(normalized);
  }
  return dois;
}

/**
 * Extracts deduplicated non-preprint candidate DOIs from an ORCID works payload,
 * excluding works already represented in existingBib.
 */
export function extractOrcidCandidates(orcidPayload, existingBib = { dois: new Set(), titles: new Set() }) {
  const groups = orcidPayload?.group || [];
  const seenCandidateDois = new Set();
  const candidates = [];

  for (const group of groups) {
    const summary = group?.['work-summary']?.[0];
    if (!summary) continue;

    const groupTitle = summary.title?.title?.value || '';
    const groupTitleNorm = normalizeTitle(groupTitle);
    const groupDois = extractOrcidGroupDois(group);

    if (groupDois.some((d) => existingBib.dois.has(d))) continue;
    if (groupTitleNorm && existingBib.titles.has(groupTitleNorm)) continue;

    const formalDois = groupDois.filter((d) => !isPreprintDoi(d));
    if (formalDois.length === 0) continue;

    const yearRaw = summary['publication-date']?.year?.value;
    const orcidYear = yearRaw ? parseInt(yearRaw, 10) : undefined;
    const orcidJournal = summary['journal-title']?.value || '';

    for (const doi of formalDois) {
      if (seenCandidateDois.has(doi)) continue;
      seenCandidateDois.add(doi);
      candidates.push({
        doi,
        orcidYear: Number.isFinite(orcidYear) ? orcidYear : undefined,
        orcidTitle: groupTitle,
        orcidJournal,
      });
    }
  }

  return candidates;
}

/**
 * Reconstructs plain abstract text from OpenAlex's abstract_inverted_index.
 */
export function reconstructAbstractFromInvertedIndex(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const words = [];
  for (const [token, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      words[pos] = token;
    }
  }
  return words
    .filter((token) => typeof token === 'string' && token.length > 0)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Converts HTML inline emphasis/script tags to BibTeX-safe inline formatting
 * and replaces stray literal braces so bibtex-parse-js never sees unbalanced groups.
 */
export function sanitizeBibTeXText(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/\r?\n+/g, ' ')
    .replace(/\{/g, '(')
    .replace(/\}/g, ')')
    .replace(/<\s*(?:i|em)\b[^>]*>(.*?)<\s*\/\s*(?:i|em)\s*>/gi, '\\textit{$1}')
    .replace(/<\s*(?:b|strong)\b[^>]*>(.*?)<\s*\/\s*(?:b|strong)\s*>/gi, '\\textbf{$1}')
    .replace(/<\s*sub\b[^>]*>(.*?)<\s*\/\s*sub\s*>/gi, '\\textsubscript{$1}')
    .replace(/<\s*sup\b[^>]*>(.*?)<\s*\/\s*sup\s*>/gi, '\\textsuperscript{$1}')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function authorshipMatchesTarget(work, targetOrcid, targetOpenAlexId) {
  const authorships = work?.authorships || [];
  if (authorships.length === 0) return true;

  const cleanOrcid = targetOrcid ? targetOrcid.replace(/^https?:\/\/orcid\.org\//i, '').toLowerCase() : '';
  const cleanOaId = targetOpenAlexId ? targetOpenAlexId.replace(/^https?:\/\/openalex\.org\//i, '').toUpperCase() : '';

  return authorships.some((entry) => {
    const entryOrcid = (entry?.author?.orcid || '').replace(/^https?:\/\/orcid\.org\//i, '').toLowerCase();
    if (cleanOrcid && entryOrcid === cleanOrcid) return true;
    const entryOaId = (entry?.author?.id || '').replace(/^https?:\/\/openalex\.org\//i, '').toUpperCase();
    if (cleanOaId && entryOaId === cleanOaId) return true;
    const name = (entry?.author?.display_name || entry?.raw_author_name || '').toLowerCase().replace(/[^a-z]/g, '');
    return name === 'zihaohuang' || name === 'huangzihao';
  });
}

function buildCitationKey(authors, year, title, usedKeys) {
  const firstAuthor = authors[0] || 'author';
  const nameTokens = firstAuthor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .trim()
    .split(/\s+/);
  const lastName = nameTokens[nameTokens.length - 1] || 'author';

  const titleWords = (title || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 2 && !KEY_STOPWORDS.has(w));
  const keyword = titleWords[0] || 'paper';

  const base = `${lastName}${year}${keyword}`;
  if (!usedKeys.has(base)) {
    usedKeys.add(base);
    return base;
  }

  let suffixIndex = 0;
  while (true) {
    const suffix = String.fromCharCode(97 + (suffixIndex % 26)) + (suffixIndex >= 26 ? String(Math.floor(suffixIndex / 26)) : '');
    const candidate = `${base}${suffix}`;
    if (!usedKeys.has(candidate)) {
      usedKeys.add(candidate);
      return candidate;
    }
    suffixIndex += 1;
  }
}

function formatPages(biblio) {
  if (!biblio) return '';
  const first = biblio.first_page ? String(biblio.first_page).trim() : '';
  const last = biblio.last_page ? String(biblio.last_page).trim() : '';
  if (first && last && first !== last) return `${first}--${last}`;
  return first || last || '';
}

/**
 * Merges ORCID whitelist candidates with OpenAlex metadata, filters preprints/non-articles,
 * sorts descending by year and publication date, and emits structured BibTeX records.
 */
export function buildCoauthoredEntries(candidates, openAlexWorks, options = {}) {
  const targetOrcid = options.orcid || '0000-0002-7443-6515';
  const targetOpenAlexId = options.openAlexAuthorId || 'A5035422964';
  const existingTitles = options.existingTitles || new Set();

  const worksByDoi = new Map();
  for (const work of openAlexWorks || []) {
    const doi = normalizeDoi(work?.doi);
    if (doi && !worksByDoi.has(doi)) {
      worksByDoi.set(doi, work);
    }
  }

  const rawEntries = [];
  for (const candidate of candidates) {
    const work = worksByDoi.get(candidate.doi);
    if (work) {
      if (REJECTED_OPENALEX_TYPES.has(work.type)) continue;
      if (!authorshipMatchesTarget(work, targetOrcid, targetOpenAlexId)) continue;
    }

    const title = sanitizeBibTeXText(work?.title || candidate.orcidTitle || '');
    if (!title) continue;
    const titleNorm = normalizeTitle(title);
    if (titleNorm && existingTitles.has(titleNorm)) continue;

    const year = candidate.orcidYear || work?.publication_year;
    if (!year) continue;

    const pubDate = work?.publication_date || `${year}-01-01`;
    const dateMatch = /^(\d{4})-(\d{2})/.exec(pubDate);
    const month = dateMatch && parseInt(dateMatch[1], 10) === year ? parseInt(dateMatch[2], 10) : undefined;

    const authors = (work?.authorships || [])
      .map((a) => sanitizeBibTeXText(a?.author?.display_name || a?.raw_author_name || ''))
      .filter(Boolean);
    if (authors.length === 0) continue;

    const journal = sanitizeBibTeXText(
      work?.primary_location?.source?.display_name || candidate.orcidJournal || '',
    );
    if (!journal) continue;

    const volume = work?.biblio?.volume ? sanitizeBibTeXText(String(work.biblio.volume)) : '';
    const number = work?.biblio?.issue ? sanitizeBibTeXText(String(work.biblio.issue)) : '';
    const pages = sanitizeBibTeXText(formatPages(work?.biblio));
    const abstract = sanitizeBibTeXText(reconstructAbstractFromInvertedIndex(work?.abstract_inverted_index));

    rawEntries.push({
      doi: candidate.doi,
      title,
      authors,
      journal,
      year,
      month,
      pubDate,
      volume,
      number,
      pages,
      abstract,
    });
  }

  rawEntries.sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    if (b.pubDate !== a.pubDate) return b.pubDate.localeCompare(a.pubDate);
    return a.doi.localeCompare(b.doi);
  });

  const usedKeys = new Set();
  return rawEntries.map((entry) => ({
    ...entry,
    citationKey: buildCitationKey(entry.authors, entry.year, entry.title, usedKeys),
  }));
}

/**
 * Formats co-authored publication records into a valid BibTeX file string.
 */
export function formatBibTeXDocument(entries, metadata = {}) {
  const orcid = metadata.orcid || '0000-0002-7443-6515';
  const header = [
    `% Auto-generated peer-reviewed co-authored publications synced via ORCID (${orcid}) and OpenAlex.`,
    '% Preprints and papers curated in content/publications.bib are excluded automatically.',
    '% Regenerate with: pnpm run sync:coauthored',
    '',
  ].join('\n');

  const body = entries
    .map((entry) => {
      const fields = [
        `  title = {${entry.title}}`,
        `  author = {${entry.authors.join(' and ')}}`,
        `  journal = {${entry.journal}}`,
        `  year = {${entry.year}}`,
      ];
      if (entry.month) fields.push(`  month = {${entry.month}}`);
      if (entry.volume) fields.push(`  volume = {${entry.volume}}`);
      if (entry.number) fields.push(`  number = {${entry.number}}`);
      if (entry.pages) fields.push(`  pages = {${entry.pages}}`);
      fields.push(`  doi = {${entry.doi}}`);
      if (entry.abstract) fields.push(`  abstract = {${entry.abstract}}`);

      return `@article{${entry.citationKey},\n${fields.join(',\n')}\n}`;
    })
    .join('\n\n');

  return `${header}${body}\n`;
}
