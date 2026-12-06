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

test('normalizePersonalNote trims fields, defaults symbol to ♑, and filters blank tags', () => {
  const normalized = normalizePersonalNote({
    symbol: '  ',
    trigger_label: '  Off the Record  ',
    badge: '  Capricorn · INFJ  ',
    quote: '  Drawn to slow variables.  ',
    tags: ['  Long-horizon  ', '', '   ', 123, 'Deep talks'],
  });

  assert.deepEqual(normalized, {
    symbol: '♑',
    trigger_label: 'Off the Record',
    badge: 'Capricorn · INFJ',
    quote: 'Drawn to slow variables.',
    tags: ['Long-horizon', 'Deep talks'],
  });

  const withoutOptionalFields = normalizePersonalNote({
    trigger_label: 'Note',
    badge: 'Badge',
    quote: 'Quote',
  });
  assert.deepEqual(withoutOptionalFields, {
    symbol: '♑',
    trigger_label: 'Note',
    badge: 'Badge',
    quote: 'Quote',
    tags: [],
  });
});

test('bilingual about.toml files define valid spec-matching personal_note configs', () => {
  const aboutEn = parse(read('content/about.toml'));
  const aboutZh = parse(read('content_zh/about.toml'));

  assert.deepEqual(normalizePersonalNote(aboutEn.profile?.personal_note), {
    symbol: '♑',
    trigger_label: 'Off the Record',
    badge: 'Capricorn · INFJ',
    quote:
      'Drawn to slow variables and long horizons—in forest dynamics as in life. Quiet at first, always open to thoughtful conversations.',
    tags: ['Long-horizon', 'Deep talks', 'Forests & RS'],
  });

  assert.deepEqual(normalizePersonalNote(aboutZh.profile?.personal_note), {
    symbol: '♑',
    trigger_label: '科研之外',
    badge: '摩羯座 · INFJ',
    quote:
      '偏爱慢变量与长周期——森林年轮如此，科研与相处亦然。慢热，但始终欢迎认真、深入的交流。',
    tags: ['长期主义', '深度讨论', '林间与遥感'],
  });
});

test('homepage data layer defines ProfilePersonalNote and threads personalNote to Profile', () => {
  const pageTypes = read('src/types/page.ts');
  const homePage = read('src/app/page.tsx');
  const homeClient = read('src/components/home/HomePageClient.tsx');

  assert.match(pageTypes, /export interface ProfilePersonalNote/);
  assert.match(homePage, /normalizePersonalNote/);
  assert.match(homePage, /personalNote/);
  assert.match(homeClient, /personalNote\?:\s*ProfilePersonalNote\s*\|\s*null/);
  assert.match(homeClient, /personalNote=\{data\.personalNote\}/);
});

test('PersonalNotePopover implements accessible upward popover, constellation SVG, dismissal handlers, and print:hidden', () => {
  const popover = read('src/components/home/PersonalNotePopover.tsx');
  const profile = read('src/components/home/Profile.tsx');

  assert.match(popover, /print:hidden/);
  assert.match(popover, /aria-expanded=\{isOpen\}/);
  assert.match(popover, /aria-controls=\{popoverId\}/);
  assert.match(popover, /bottom-full mb-2\.5 left-0 w-full/);
  assert.match(popover, /event\.key === ['"]Escape['"]/);
  assert.match(popover, /pointerdown|mousedown/);
  assert.match(popover, /removeEventListener/);
  assert.match(popover, /<svg[\s\S]*?<polyline[\s\S]*?<circle/);
  assert.doesNotMatch(popover, /Capricorn|INFJ|摩羯座|科研之外|Off the Record/);
  assert.doesNotMatch(profile, /Capricorn|INFJ|摩羯座|科研之外|Off the Record/);

  assert.match(profile, /import PersonalNotePopover from ['"]@\/components\/home\/PersonalNotePopover['"]/);
  assert.match(profile, /\{personalNote && <PersonalNotePopover personalNote=\{personalNote\} \/>\}/);
});

test('PersonalNotePopover renders monochrome SVG glyph for default symbol to prevent color emoji fallback', () => {
  const popover = read('src/components/home/PersonalNotePopover.tsx');
  assert.match(popover, /SymbolMark/);
  assert.match(popover, /['"]\\u2651['"]|['"]♑['"]/);
  assert.match(popover, /<svg[\s\S]*?stroke="currentColor"[\s\S]*?<path/);
});

test('PersonalNotePopover meets light-mode contrast, focus-visible ring, and close button target size', () => {
  const popover = read('src/components/home/PersonalNotePopover.tsx');

  // Closed trigger pill uses neutral-600 (not neutral-500) on light surface
  assert.match(popover, /text-neutral-600 dark:text-slate-300 hover:text-primary/);
  // Close button uses neutral-600, >=24px target (p-1.5 -m-1.5 around h-3.5 w-3.5), and focus-visible ring
  assert.match(
    popover,
    /aria-label=\{messages\.projects\.close\}[\s\S]*?p-1\.5 -m-1\.5[\s\S]*?text-neutral-600 dark:text-slate-300[\s\S]*?focus-visible:ring-2/,
  );
  // First tag uses darker accent in light mode for readable contrast
  assert.match(popover, /text-accent-dark dark:text-accent/);
});
