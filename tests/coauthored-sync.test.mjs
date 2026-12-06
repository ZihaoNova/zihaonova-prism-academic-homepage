import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import bibtexParse from 'bibtex-parse-js';
import {
  normalizeDoi,
  isPreprintDoi,
  extractExistingBibKeysAndIds,
  extractOrcidCandidates,
  reconstructAbstractFromInvertedIndex,
  sanitizeBibTeXText,
  buildCoauthoredEntries,
  formatBibTeXDocument,
} from '../scripts/lib/coauthoredSync.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('normalizeDoi strips URL prefixes and lowercases DOIs', () => {
  assert.equal(normalizeDoi('https://doi.org/10.1016/J.JENVMAN.2024.121185 '), '10.1016/j.jenvman.2024.121185');
  assert.equal(normalizeDoi('http://dx.doi.org/10.1109/TGRS.2023.3322163'), '10.1109/tgrs.2023.3322163');
  assert.equal(normalizeDoi('doi:10.3390/rs18162749'), '10.3390/rs18162749');
});

test('isPreprintDoi detects SSRN, arXiv, bioRxiv, Research Square, and preprints servers', () => {
  assert.equal(isPreprintDoi('10.2139/ssrn.4790089'), true);
  assert.equal(isPreprintDoi('10.48550/arXiv.2409.19606'), true);
  assert.equal(isPreprintDoi('10.1101/2024.01.01.123456'), true);
  assert.equal(isPreprintDoi('10.21203/rs.3.rs-12345/v1'), true);
  assert.equal(isPreprintDoi('10.1016/j.jenvman.2024.121185'), false);
  assert.equal(isPreprintDoi('10.3390/rs18162749'), false);
});

test('extractOrcidCandidates skips publications.bib entries and SSRN-only groups, while extracting formal DOIs bundled in other groups', () => {
  const existingBib = extractExistingBibKeysAndIds(`
    @article{huang2025nepProjection,
      title = {Integrating LUCC and forest aging},
      doi = {10.1016/j.agrformet.2025.110462},
    }
  `);

  const orcidPayload = {
    group: [
      {
        'work-summary': [{ type: 'journal-article', title: { title: { value: 'Integrating LUCC and forest aging' } }, 'publication-date': { year: { value: '2025' } }, 'journal-title': { value: 'Agricultural and Forest Meteorology' } }],
        'external-ids': {
          'external-id': [
            { 'external-id-type': 'doi', 'external-id-value': '10.2139/ssrn.4882944' },
            { 'external-id-type': 'doi', 'external-id-value': '10.1016/j.agrformet.2025.110462' },
          ],
        },
      },
      {
        'work-summary': [{ type: 'other', title: { title: { value: 'On-Year Off-Year Bamboo' } }, 'publication-date': { year: { value: '2025' } }, 'journal-title': { value: 'SSRN' } }],
        'external-ids': {
          'external-id': [{ 'external-id-type': 'doi', 'external-id-value': '10.2139/ssrn.5366304' }],
        },
      },
      {
        'work-summary': [{ type: 'other', title: { title: { value: 'Chlorophyll Fluorescence Explains' } }, 'publication-date': { year: { value: '2024' } }, 'journal-title': { value: 'SSRN' } }],
        'external-ids': {
          'external-id': [
            { 'external-id-type': 'doi', 'external-id-value': '10.2139/ssrn.4790089' },
            { 'external-id-type': 'doi', 'external-id-value': '10.2139/ssrn.4747910' },
            { 'external-id-type': 'doi', 'external-id-value': '10.1016/j.jenvman.2024.121185' },
          ],
        },
      },
      {
        'work-summary': [{ type: 'journal-article', title: { title: { value: 'Bamboo carbon sequestration' } }, 'publication-date': { year: { value: '2026' } }, 'journal-title': { value: 'Agricultural and Forest Meteorology' } }],
        'external-ids': {
          'external-id': [
            { 'external-id-type': 'doi', 'external-id-value': '10.2139/ssrn.5367788' },
            { 'external-id-type': 'doi', 'external-id-value': '10.1016/j.agrformet.2026.111260' },
          ],
        },
      },
    ],
  };

  const candidates = extractOrcidCandidates(orcidPayload, existingBib);
  assert.deepEqual(
    candidates.map((c) => c.doi),
    ['10.1016/j.jenvman.2024.121185', '10.1016/j.agrformet.2026.111260'],
  );
  assert.equal(candidates[0].orcidYear, 2024);
  assert.equal(candidates[1].orcidYear, 2026);
});

test('reconstructAbstractFromInvertedIndex rebuilds ordered abstract text cleanly', () => {
  const index = {
    Chlorophyll: [0],
    fluorescence: [1],
    drives: [2],
    bamboo: [3, 6],
    carbon: [4],
    in: [5],
    'forests.': [7],
  };
  assert.equal(
    reconstructAbstractFromInvertedIndex(index),
    'Chlorophyll fluorescence drives bamboo carbon in bamboo forests.',
  );
  assert.equal(reconstructAbstractFromInvertedIndex(null), '');
});

test('sanitizeBibTeXText balances braces and cleans HTML tags', () => {
  assert.equal(sanitizeBibTeXText('Value {a} and <i>Pinus</i> CO<sub>2</sub>\nnext line'), 'Value (a) and \\textit{Pinus} CO\\textsubscript{2} next line');
});

test('buildCoauthoredEntries and formatBibTeXDocument produce valid parseable BibTeX sorted by year desc', () => {
  const candidates = [
    { doi: '10.1016/j.jenvman.2024.121185', orcidYear: 2024, orcidTitle: 'Old', orcidJournal: 'SSRN' },
    { doi: '10.1016/j.agrformet.2026.111260', orcidYear: 2026, orcidTitle: 'New', orcidJournal: 'Agricultural and Forest Meteorology' },
  ];
  const openAlexWorks = [
    {
      id: 'https://openalex.org/W4398231415',
      doi: 'https://doi.org/10.1016/j.jenvman.2024.121185',
      type: 'article',
      publication_year: 2024,
      publication_date: '2024-06-01',
      title: 'Effects of chlorophyll fluorescence on moso bamboo',
      primary_location: { source: { display_name: 'Journal of Environmental Management' } },
      authorships: [
        { author: { display_name: 'Yanxin Xu' } },
        { author: { display_name: 'Zihao Huang', orcid: 'https://orcid.org/0000-0002-7443-6515' } },
      ],
      biblio: { volume: '360', issue: null, first_page: '121185', last_page: '121185' },
      abstract_inverted_index: { Bamboo: [0], 'study.': [1] },
    },
    {
      id: 'https://openalex.org/W2',
      doi: 'https://doi.org/10.1016/j.agrformet.2026.111260',
      type: 'article',
      publication_year: 2026,
      publication_date: '2026-03-15',
      title: 'Spatio-temporal evolution of carbon sequestration',
      primary_location: { source: { display_name: 'Agricultural and Forest Meteorology' } },
      authorships: [
        { author: { display_name: 'Fangjie Mao' } },
        { author: { display_name: 'Zihao Huang', orcid: 'https://orcid.org/0000-0002-7443-6515' } },
      ],
      biblio: { volume: '380', issue: '2', first_page: '111260', last_page: '111260' },
      abstract_inverted_index: null,
    },
  ];

  const entries = buildCoauthoredEntries(candidates, openAlexWorks);
  assert.equal(entries.length, 2);
  assert.equal(entries[0].year, 2026);
  assert.equal(entries[1].year, 2024);

  const bibText = formatBibTeXDocument(entries, { orcid: '0000-0002-7443-6515' });
  const parsed = bibtexParse.toJSON(bibText);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].entryTags.journal, 'Agricultural and Forest Meteorology');
  assert.equal(parsed[1].entryTags.abstract, 'Bamboo study.');
});

test('content/coauthored.bib contains verified peer-reviewed co-authored entries with zero overlap and zero preprints', () => {
  const coreBib = read('content/publications.bib');
  const coBib = read('content/coauthored.bib');

  const coreParsed = bibtexParse.toJSON(coreBib);
  const coParsed = bibtexParse.toJSON(coBib);

  assert.ok(coParsed.length >= 44, `Expected at least 44 co-authored entries, got ${coParsed.length}`);

  const coreDois = new Set(coreParsed.map((e) => normalizeDoi(e.entryTags.doi)));
  const coDois = coParsed.map((e) => normalizeDoi(e.entryTags.doi));

  assert.equal(new Set(coDois).size, coParsed.length, 'Every co-authored entry must have a unique DOI');
  for (const doi of coDois) {
    assert.ok(doi, 'Every co-authored entry must have a DOI');
    assert.equal(isPreprintDoi(doi), false, `Must not include preprint DOI: ${doi}`);
    assert.equal(coreDois.has(doi), false, `Must not duplicate publications.bib DOI: ${doi}`);
  }

  for (const entry of coParsed) {
    assert.match(entry.entryTags.author, /Zihao Huang/i, `Zihao Huang must be in author list for ${entry.citationKey}`);
    assert.ok(entry.entryTags.journal, `Journal must be present for ${entry.citationKey}`);
    assert.ok(entry.entryTags.year, `Year must be present for ${entry.citationKey}`);
  }
});
