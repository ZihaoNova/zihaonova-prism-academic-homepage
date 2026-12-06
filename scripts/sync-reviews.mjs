import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'smol-toml';
import {
  KNOWN_REVIEW_JOURNALS,
  extractOrcidPeerReviewGroups,
  updateServicesTomlFile,
} from './lib/peerReviewSync.mjs';

const ROOT_DIR = process.cwd();
const DEFAULT_ORCID = '0000-0002-7443-6515';

function resolveOrcidFromConfig() {
  try {
    const config = parse(fs.readFileSync(path.join(ROOT_DIR, 'content', 'config.toml'), 'utf8'));
    const url = String(config?.social?.orcid || '');
    const match = url.match(/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i);
    if (match) return match[1];
  } catch {
    // Fallback cleanly
  }
  return DEFAULT_ORCID;
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} fetching ${url}`);
  }
  return res.json();
}

async function resolveUnknownIssns(groups) {
  const resolved = {};
  for (const group of groups) {
    if (KNOWN_REVIEW_JOURNALS[group.issn]) continue;
    try {
      const source = await fetchJson(
        `https://api.openalex.org/sources/issn:${encodeURIComponent(group.issn)}?select=id,display_name,host_organization_name`,
      );
      if (source?.display_name) {
        resolved[group.issn] = source;
      }
    } catch (error) {
      console.warn(`Warning: could not resolve ISSN ${group.issn} from OpenAlex: ${error.message}`);
    }
  }
  return resolved;
}

async function main() {
  const offlineArg = process.argv.find((arg) => arg.startsWith('--offline-json='));
  const orcid = resolveOrcidFromConfig();

  const orcidJson = offlineArg
    ? JSON.parse(fs.readFileSync(path.resolve(offlineArg.split('=')[1]), 'utf8'))
    : await fetchJson(`https://pub.orcid.org/v3.0/${orcid}/peer-reviews`, { Accept: 'application/json' });

  const orcidGroups = extractOrcidPeerReviewGroups(orcidJson);
  const resolvedByIssn = offlineArg ? {} : await resolveUnknownIssns(orcidGroups);

  const targets = [
    { filePath: path.join(ROOT_DIR, 'content', 'services.toml'), locale: 'en' },
    { filePath: path.join(ROOT_DIR, 'content_zh', 'services.toml'), locale: 'zh' },
  ];

  for (const target of targets) {
    const raw = fs.readFileSync(target.filePath, 'utf8');
    const next = updateServicesTomlFile(raw, orcidGroups, target.locale, resolvedByIssn);
    fs.writeFileSync(target.filePath, next, 'utf8');
  }

  const totalReviews = orcidGroups.reduce((sum, g) => sum + g.reviewCount, 0);
  console.log(`Synced ${totalReviews} peer reviews across ${orcidGroups.length} journals from ORCID (${orcid}).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
