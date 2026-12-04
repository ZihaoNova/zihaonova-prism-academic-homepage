import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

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
