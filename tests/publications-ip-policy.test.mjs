import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'smol-toml';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('defines PatentItem, SoftwareItem, and bilingual i18n labels', () => {
  const pageTypes = read('src/types/page.ts');
  const messages = read('src/lib/i18n/messages.ts');

  assert.match(pageTypes, /export interface PatentItem/);
  assert.match(pageTypes, /export interface SoftwareItem/);
  assert.match(pageTypes, /patents\?:\s*PatentItem\[\]/);
  assert.match(pageTypes, /software\?:\s*SoftwareItem\[\]/);

  for (const key of [
    'patentsTitle',
    'softwareTitle',
    'patentNumber',
    'publicationNumber',
    'certificateNumber',
    'grantDate',
    'applicationDate',
    'patentee',
    'registrationNumber',
    'viewRecord',
    'coreOutputsTab',
    'papersTab',
    'coauthoredTab',
    'coauthoredNotice',
    'patentsTab',
    'softwareTab',
  ]) {
    assert.equal(
      (messages.match(new RegExp(`${key}:`, 'g')) ?? []).length,
      3,
      `Expected 3 occurrences of ${key} (interface, en, zh)`,
    );
  }
});

test('renders #patents and #software sections below papers in PublicationsList without altering paper cards', () => {
  const list = read('src/components/publications/PublicationsList.tsx');

  assert.match(list, /id="patents"/);
  assert.match(list, /id="software"/);
  assert.match(list, /scroll-mt-24/);
  assert.match(list, /config\.patents\s*&&\s*config\.patents\.length\s*>\s*0/);
  assert.match(list, /config\.software\s*&&\s*config\.software\.length\s*>\s*0/);
  assert.match(list, /Zihao Huang/);
  assert.match(list, /黄子豪/);
  assert.ok(
    list.indexOf('filteredPublications.map') < list.indexOf('id="patents"'),
    '#patents section must appear below the journal publications list',
  );
});

test('supports Option 1b segmented section tabs with Core Outputs and Co-authored in PublicationsList', () => {
  const pageTypes = read('src/types/page.ts');
  const list = read('src/components/publications/PublicationsList.tsx');

  assert.match(pageTypes, /count\?:\s*number/);
  assert.match(pageTypes, /coauthored_source\?:\s*string/);
  assert.match(list, /useState<'all'\s*\|\s*'papers'\s*\|\s*'coauthored'\s*\|\s*'patents'\s*\|\s*'software'>\('all'\)/);
  assert.match(list, /messages\.publications\.coreOutputsTab/);
  assert.match(list, /messages\.publications\.coauthoredTab/);
  assert.match(list, /activeSection === 'all' \|\| activeSection === 'papers' \|\| activeSection === 'coauthored'/);
  assert.match(list, /activeSection === 'all' \|\| activeSection === 'patents'/);
  assert.match(list, /activeSection === 'all' \|\| activeSection === 'software'/);

  for (const file of ['content/publications.toml', 'content_zh/publications.toml']) {
    const data = parse(read(file));
    assert.equal(data.coauthored_source, 'coauthored.bib', `${file} should declare coauthored_source = "coauthored.bib"`);
    const sw = data.software?.find((item) => item.id === 'software-copyrights-5');
    assert.equal(sw?.count, 5, `${file} software-copyrights-5 should declare count = 5`);
  }
});

test('PublicationsList makes paper titles clickable links using DOI with URL fallback', () => {
  const list = read('src/components/publications/PublicationsList.tsx');
  assert.match(list, /const articleUrl = pub\.doi \? `https:\/\/doi\.org\/\$\{pub\.doi\}` : pub\.url;/);
  assert.match(list, /<h3[\s\S]*?<a[\s\S]*?href=\{articleUrl\}[\s\S]*?<FormattedBibTeXText/);
});

test('publications.bib has unique verified DOIs and OpenAlex abstracts', () => {
  const bib = read('content/publications.bib');
  const doiMatches = [...bib.matchAll(/^\s*doi\s*=\s*\{([^}]+)\}/gm)].map((m) => m[1].trim().toLowerCase());
  assert.equal(doiMatches.length, 7);
  assert.equal(new Set(doiMatches).size, 7, 'Every paper in publications.bib must have a unique DOI');
  assert.match(bib, /@article\{huang2023forestAge,[\s\S]*?doi\s*=\s*\{10\.1109\/tgrs\.2023\.3322163\}/i);

  const abstractMatches = [...bib.matchAll(/^\s*abstract\s*=\s*\{[^}]+\}/gm)];
  assert.ok(abstractMatches.length >= 6, 'Expected at least 6 papers with official abstracts');
});
