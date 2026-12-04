import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('ProjectsPage hides redundant category pills when one or zero categories have items', () => {
  const projectsPage = read('src/components/pages/ProjectsPage.tsx');
  assert.match(projectsPage, /categoryTabs\.length\s*>\s*1/);
});
