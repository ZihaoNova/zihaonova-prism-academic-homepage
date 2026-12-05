import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('News uses Next.js Link for internal routes and anchor _blank for external links', () => {
  const news = read('src/components/home/News.tsx');
  assert.match(news, /import Link from ['"]next\/link['"]/);
  assert.match(news, /item\.link\.startsWith\(['"]\/['"]\)/);
  assert.match(news, /<Link[\s\S]*?href=\{item\.link\}/);
  assert.match(news, /target="_blank"/);
  assert.match(news, /min-w-\[4rem\]/);
});

test('Home page supports research highlights sourced from research.toml pillars', () => {
  const page = read('src/app/page.tsx');
  const client = read('src/components/home/HomePageClient.tsx');
  const featured = read('src/components/home/FeaturedProjects.tsx');
  const pageTypes = read('src/types/page.ts');

  assert.match(pageTypes, /href\?:\s*string/);
  assert.match(page, /case ['"]research['"]:/);
  assert.match(page, /\/research\/#\$\{encodeURIComponent\(pillar\.id\)\}/);
  assert.match(client, /case ['"]research['"]:/);
  assert.match(featured, /viewAllHref\?:\s*string/);
  assert.match(featured, /project\.href\s*\|\|/);
});
