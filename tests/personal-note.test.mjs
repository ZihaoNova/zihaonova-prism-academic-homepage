import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'smol-toml';
import { normalizePersonalNote } from '../src/lib/personalNote.mjs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('normalizePersonalNote returns null for absent or incomplete inputs', () => {
  for (const invalid of [
    undefined,
    null,
    'text',
    42,
    [],
    {},
    { trigger_label: 'Off the Record', badge: 'Capricorn · INFJ' },
    { trigger_label: '   ', badge: 'Capricorn · INFJ', quote: 'Hello' },
    { trigger_label: 'Off the Record', badge: '   ', quote: 'Hello' },
    { trigger_label: 'Off the Record', badge: 'Capricorn · INFJ', quote: '   ' },
  ]) {
    assert.equal(normalizePersonalNote(invalid), null);
  }
});

test('normalizePersonalNote trims fields, defaults symbol to ♑, and normalizes optional footnote', () => {
  const normalized = normalizePersonalNote({
    symbol: '  ',
    trigger_label: '  Off the Record  ',
    badge: '  Capricorn · INFJ  ',
    quote: '  Drawn to slow variables.  ',
    footnote: '  Capricornian discipline · INFJ quiet empathy  ',
  });

  assert.deepEqual(normalized, {
    symbol: '♑',
    trigger_label: 'Off the Record',
    badge: 'Capricorn · INFJ',
    quote: 'Drawn to slow variables.',
    footnote: 'Capricornian discipline · INFJ quiet empathy',
  });

  const withoutOptionalFields = normalizePersonalNote({
    trigger_label: 'Note',
    badge: 'Badge',
    quote: 'Quote',
    footnote: '   ',
  });
  assert.deepEqual(withoutOptionalFields, {
    symbol: '♑',
    trigger_label: 'Note',
    badge: 'Badge',
    quote: 'Quote',
  });
});

test('bilingual about.toml files define concise persona footnote and omit redundant tags', () => {
  const aboutEn = parse(read('content/about.toml'));
  const aboutZh = parse(read('content_zh/about.toml'));

  assert.equal(aboutEn.profile?.personal_note?.tags, undefined);
  assert.equal(aboutZh.profile?.personal_note?.tags, undefined);

  assert.deepEqual(normalizePersonalNote(aboutEn.profile?.personal_note), {
    symbol: '♑',
    trigger_label: 'Off the Record',
    badge: 'Capricorn · INFJ',
    quote:
      'Drawn to slow variables and long horizons—in forest rings as in life. Quiet at first, open to sincere dialogue.',
    footnote: 'Capricornian order · INFJ warmth',
  });

  assert.deepEqual(normalizePersonalNote(aboutZh.profile?.personal_note), {
    symbol: '♑',
    trigger_label: '科研之外',
    badge: '摩羯座 · INFJ',
    quote:
      '偏爱慢变量与长周期——森林年轮如此，治学与相处亦然。慢热，但始终欢迎真诚、深入的交流。',
    footnote: '摩羯的秩序与笃定 · INFJ 的内敛与共情',
  });
});

test('homepage data layer defines ProfilePersonalNote and threads personalNote to Profile', () => {
  const pageTypes = read('src/types/page.ts');
  const homePage = read('src/app/page.tsx');
  const homeClient = read('src/components/home/HomePageClient.tsx');

  assert.match(pageTypes, /export interface ProfilePersonalNote/);
  assert.match(pageTypes, /footnote\?:\s*string/);
  assert.doesNotMatch(pageTypes, /export interface ProfilePersonalNote[\s\S]*?tags:/);
  assert.match(homePage, /normalizePersonalNote/);
  assert.match(homePage, /personalNote/);
  assert.match(homeClient, /personalNote\?:\s*ProfilePersonalNote\s*\|\s*null/);
  assert.match(homeClient, /personalNote=\{data\.personalNote\}/);
});

test('PersonalNotePopover locks Research Interests height via absolute inset-0 overlay to prevent layout shift', () => {
  const popover = read('src/components/home/PersonalNotePopover.tsx');
  const profile = read('src/components/home/Profile.tsx');

  // Absolute inset-0 over in-flow Research Interests guarantees 0px height change (zero scroll-anchoring jump)
  assert.match(popover, /className="relative"/);
  assert.match(popover, /absolute inset-0 z-10 flex print:hidden/);
  assert.doesNotMatch(popover, /col-start-1 row-start-1/);
  assert.doesNotMatch(popover, /bottom-full/);

  // Underlying Research Interests stays visible in print even if popover was open
  assert.match(popover, /print:!opacity-100/);
  assert.match(popover, /print:hidden/);

  // Accessibility & dismissal
  assert.match(popover, /aria-expanded=\{isOpen\}/);
  assert.match(popover, /aria-controls=\{popoverId\}/);
  assert.match(popover, /event\.key === ['"]Escape['"]/);
  assert.match(popover, /pointerdown/);
  assert.match(popover, /removeEventListener/);

  // Monochrome glyph + astronomical chart SVG with ecliptic arc & star glints
  assert.match(popover, /SymbolMark/);
  assert.match(popover, /strokeDasharray/);
  assert.match(popover, /<svg[\s\S]*?<polyline[\s\S]*?<circle/);

  // Zero hardcoded persona copy in components
  assert.doesNotMatch(popover, /Capricorn|INFJ|摩羯座|科研之外|Off the Record/);
  assert.doesNotMatch(profile, /Capricorn|INFJ|摩羯座|科研之外|Off the Record/);

  // Profile wraps Research Interests inside PersonalNotePopover when personalNote is present
  assert.match(profile, /import PersonalNotePopover from ['"]@\/components\/home\/PersonalNotePopover['"]/);
  assert.match(profile, /<PersonalNotePopover personalNote=\{personalNote\}>/);
});
