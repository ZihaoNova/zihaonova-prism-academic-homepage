import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'smol-toml';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const readToml = (path) => parse(read(path));

test('ProjectsPage hides redundant category pills when one or zero categories have items', () => {
  const projectsPage = read('src/components/pages/ProjectsPage.tsx');
  assert.match(projectsPage, /categoryTabs\.length\s*>\s*1/);
});

test('bilingual news.toml pins a concise 2026-10 patent announcement linking to /publications/#patents', () => {
  for (const file of ['content/news.toml', 'content_zh/news.toml']) {
    const data = readToml(file);
    const first = data.news?.[0];
    assert.ok(first, `${file} must have a leading news entry`);
    assert.equal(first.date, '2026-10');
    assert.equal(first.link, '/publications/#patents');
    assert.equal(first.content.includes('ZL 2022 1 1624705.1'), false, `${file} news item must stay concise without full patent details`);
    assert.match(first.content, /patent|发明专利/i);
  }
});

test('bilingual about.toml switches homepage showcase to research.toml', () => {
  for (const file of ['content/about.toml', 'content_zh/about.toml']) {
    const data = readToml(file);
    const sections = data.sections ?? [];
    assert.ok(
      sections.some((s) => s.type === 'research' && s.source === 'research.toml'),
      `${file} must source homepage highlights from research.toml`,
    );
    assert.equal(
      sections.some((s) => s.type === 'projects'),
      false,
      `${file} must not duplicate projects on the homepage`,
    );
  }
});

test('bilingual publications.toml stores the authorized patent and migrated software copyrights', () => {
  for (const file of ['content/publications.toml', 'content_zh/publications.toml']) {
    const data = readToml(file);
    const patent = data.patents?.find((p) => p.patent_number === 'ZL 2022 1 1624705.1');
    assert.ok(patent, `${file} must contain patent ZL 2022 1 1624705.1`);
    assert.equal(patent.publication_number, 'CN 115797501 B');
    assert.equal(patent.grant_date, '2026-10-23');
    assert.ok(
      data.software?.some((s) => s.id === 'software-copyrights-5'),
      `${file} must contain software-copyrights-5`,
    );
  }
});

test('bilingual projects.toml removes duplicated research themes and migrated IP items', () => {
  for (const file of ['content/projects.toml', 'content_zh/projects.toml']) {
    const data = readToml(file);
    const categoryIds = (data.categories ?? []).map((c) => c.id);
    assert.equal(categoryIds.includes('themes'), false, `${file} must drop themes category`);
    assert.equal(categoryIds.includes('ip'), false, `${file} must drop ip category`);
    for (const item of data.items ?? []) {
      assert.notEqual(item.category, 'themes', `${file} must drop themes items`);
      assert.notEqual(item.category, 'ip', `${file} must drop ip items`);
    }
  }
});
