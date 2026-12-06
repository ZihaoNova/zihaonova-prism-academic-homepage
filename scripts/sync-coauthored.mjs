import fs from 'node:fs';
import path from 'node:path';
import { parse as parseToml } from 'smol-toml';
import {
  extractExistingBibKeysAndIds,
  extractOrcidCandidates,
  buildCoauthoredEntries,
  formatBibTeXDocument,
  normalizeDoi,
} from './lib/coauthoredSync.mjs';

const DEFAULT_ORCID = '0000-0002-7443-6515';
const DEFAULT_OPENALEX_AUTHOR = 'A5035422964';
const OPENALEX_SELECT = [
  'id',
  'doi',
  'title',
  'publication_year',
  'publication_date',
  'type',
  'primary_location',
  'authorships',
  'biblio',
  'abstract_inverted_index',
].join(',');

function readJsonWithBom(filePath) {
  const buf = fs.readFileSync(filePath);
  let text;
  if (buf[0] === 0xff && buf[1] === 0xfe) {
    text = buf.slice(2).toString('utf16le');
  } else if (buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf) {
    text = buf.slice(3).toString('utf8');
  } else {
    text = buf.toString('utf8');
  }
  return JSON.parse(text);
}

function parseArgs(argv) {
  const args = {};
  for (const arg of argv) {
    if (arg.startsWith('--orcid=')) args.orcid = arg.slice('--orcid='.length).trim();
    else if (arg.startsWith('--openalex-author=')) args.openAlexAuthorId = arg.slice('--openalex-author='.length).trim();
    else if (arg.startsWith('--orcid-file=')) args.orcidFile = arg.slice('--orcid-file='.length).trim();
    else if (arg.startsWith('--openalex-file=')) args.openAlexFile = arg.slice('--openalex-file='.length).trim();
    else if (arg.startsWith('--out=')) args.out = arg.slice('--out='.length).trim();
  }
  return args;
}

function resolveOrcidFromConfig() {
  try {
    const configPath = path.join(process.cwd(), 'content', 'config.toml');
    const config = parseToml(fs.readFileSync(configPath, 'utf8'));
    const raw = config?.social?.orcid || '';
    const match = raw.match(/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i);
    return match ? match[1] : DEFAULT_ORCID;
  } catch {
    return DEFAULT_ORCID;
  }
}

async function fetchJson(url, headers = {}) {
  const response = await fetch(url, { headers });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} fetching ${url}`);
  }
  return response.json();
}

async function fetchOpenAlexAuthorWorks(authorId) {
  const works = [];
  let page = 1;
  while (true) {
    const url = `https://api.openalex.org/works?filter=author.id:${encodeURIComponent(authorId)}&per-page=100&page=${page}&select=${OPENALEX_SELECT}`;
    const data = await fetchJson(url);
    const batch = data.results || [];
    works.push(...batch);
    if (batch.length < 100) break;
    page += 1;
  }
  return works;
}

async function fetchMissingWorksByDoi(candidates, existingWorks) {
  const known = new Set(existingWorks.map((w) => normalizeDoi(w.doi)).filter(Boolean));
  const missing = candidates.filter((c) => !known.has(c.doi));
  const fetched = [];
  for (const item of missing) {
    try {
      const url = `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(item.doi)}?select=${OPENALEX_SELECT}`;
      const work = await fetchJson(url);
      if (work) fetched.push(work);
    } catch (error) {
      console.warn(`Warning: failed to enrich DOI ${item.doi} from OpenAlex: ${error.message}`);
    }
  }
  return [...existingWorks, ...fetched];
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const orcid = args.orcid || resolveOrcidFromConfig();
  const openAlexAuthorId = args.openAlexAuthorId || DEFAULT_OPENALEX_AUTHOR;
  const outPath = path.resolve(process.cwd(), args.out || path.join('content', 'coauthored.bib'));

  const coreBibPath = path.resolve(process.cwd(), 'content', 'publications.bib');
  const coreBibContent = fs.existsSync(coreBibPath) ? fs.readFileSync(coreBibPath, 'utf8') : '';
  const existingBib = extractExistingBibKeysAndIds(coreBibContent);

  const orcidPayload = args.orcidFile
    ? readJsonWithBom(path.resolve(args.orcidFile))
    : await fetchJson(`https://pub.orcid.org/v3.0/${orcid}/works`, { Accept: 'application/json' });

  const candidates = extractOrcidCandidates(orcidPayload, existingBib);

  let openAlexWorks;
  if (args.openAlexFile) {
    const raw = readJsonWithBom(path.resolve(args.openAlexFile));
    openAlexWorks = Array.isArray(raw) ? raw : (raw.results || []);
  } else {
    openAlexWorks = await fetchOpenAlexAuthorWorks(openAlexAuthorId);
    openAlexWorks = await fetchMissingWorksByDoi(candidates, openAlexWorks);
  }

  const entries = buildCoauthoredEntries(candidates, openAlexWorks, {
    orcid,
    openAlexAuthorId,
    existingTitles: existingBib.titles,
  });

  const output = formatBibTeXDocument(entries, { orcid });
  fs.writeFileSync(outPath, output, 'utf8');
  console.log(`Synced ${entries.length} peer-reviewed co-authored publications to ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
