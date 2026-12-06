import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'smol-toml';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const exists = (path) => existsSync(new URL(`../${path}`, import.meta.url));

test('research pillars and publication previews use compressed WebP assets (and preserve local originals when present)', () => {
  const hasOriginalsDir = exists('assets/originals');

  for (const file of ['content/research.toml', 'content_zh/research.toml']) {
    const data = parse(read(file));
    for (const pillar of data.pillars || []) {
      assert.match(pillar.image, /\.webp$/);
      const rel = pillar.image.replace(/^\//, '');
      assert.equal(exists(`public/${rel}`), true, `Missing WebP asset public/${rel}`);
      if (hasOriginalsDir) {
        assert.equal(
          exists(`assets/originals/${rel.replace(/\.webp$/, '.png')}`),
          true,
          `Missing archived original PNG for ${rel}`,
        );
      }
    }
  }

  const bib = read('content/publications.bib');
  const previews = [...bib.matchAll(/previews?\s*=\s*\{([^}]+)\}/g)]
    .flatMap((m) => m[1].split(';').map((s) => s.trim()))
    .filter(Boolean);
  assert.ok(previews.length > 0);
  for (const item of previews) {
    assert.match(item, /\.webp$/);
    assert.equal(exists(`public/papers/${item}`), true, `Missing WebP paper figure public/papers/${item}`);
    if (hasOriginalsDir) {
      const stem = item.replace(/\.webp$/, '');
      const hasOriginal =
        exists(`assets/originals/papers/${stem}.png`) || exists(`assets/originals/papers/${stem}.jpg`);
      assert.equal(hasOriginal, true, `Missing archived original in assets/originals/papers/${stem}`);
    }
  }

  assert.equal(exists('public/bio.jpg'), false, 'Unused public/bio.jpg should be archived out of public/');
  if (hasOriginalsDir) {
    assert.equal(exists('assets/originals/bio.jpg'), true, 'Original bio.jpg should be kept in assets/originals/');
  }
});

test('layout, robots, and sitemap provide static SEO metadata and Person JSON-LD', () => {
  const layout = read('src/app/layout.tsx');
  const robots = read('src/app/robots.ts');
  const sitemap = read('src/app/sitemap.ts');

  assert.match(layout, /application\/ld\+json/);
  assert.match(layout, /'@type':\s*'Person'/);
  assert.match(layout, /metadataBase:\s*new URL/);
  assert.match(robots, /export const dynamic = ['"]force-static['"]/);
  assert.match(sitemap, /export const dynamic = ['"]force-static['"]/);
});

test('CV supports downloadable uploaded PDF and academic profile icons', () => {
  const pageTypes = read('src/types/page.ts');
  const cardPage = read('src/components/pages/CardPage.tsx');
  const messages = read('src/lib/i18n/messages.ts');
  const nav = read('src/components/layout/Navigation.tsx');
  const footer = read('src/components/layout/Footer.tsx');
  const globals = read('src/app/globals.css');
  const profile = read('src/components/home/Profile.tsx');

  assert.match(pageTypes, /pdf_url\?:\s*string/);
  assert.doesNotMatch(pageTypes, /printable\?:\s*boolean/);
  assert.match(cardPage, /config\.pdf_url/);
  assert.match(cardPage, /withBasePath\(config\.pdf_url\)/);
  assert.doesNotMatch(cardPage, /window\.print\(\)/);
  assert.match(nav, /print:hidden/);
  assert.match(footer, /print:hidden/);
  assert.match(globals, /@media print[\s\S]*\.dark/);
  assert.match(read('.gitignore'), /\/assets\/originals\//);
  assert.equal((messages.match(/downloadCv:/g) ?? []).length, 3);
  assert.equal((messages.match(/learnMore:/g) ?? []).length, 3);
  assert.match(profile, /ScopusIcon/);
  assert.match(profile, /WebOfScienceIcon/);
  assert.match(profile, /OpenAlexIcon/);
  assert.match(profile, /RedNoteIcon/);
  assert.match(profile, /social\.gee/);
  assert.match(profile, /social\.zenodo/);
  assert.match(profile, /social\.rednote/);
  assert.doesNotMatch(profile, /SciProfilesIcon|social\.sciprofiles/);
  assert.match(
    profile,
    /social\.institutional_profile[\s\S]*social\.github[\s\S]*social\.google_scholar[\s\S]*social\.orcid[\s\S]*social\.researchgate[\s\S]*social\.scopus[\s\S]*social\.openalex[\s\S]*social\.rednote/
  );

  for (const file of ['content/cv.toml', 'content_zh/cv.toml']) {
    assert.equal(parse(read(file)).printable, undefined);
  }
  assert.match(read('content/bio.md'), /co-authored \*\*44\*\*/);
  assert.match(read('content_zh/bio.md'), /\*\*44\*\*篇/);
});

test('Profile tooltips avoid left overflow and 1st-author metric & ORCID review counts stay synced', () => {
  const profile = read('src/components/home/Profile.tsx');
  const datasets = read('src/lib/publicationDatasets.ts');
  const homePage = read('src/app/page.tsx');
  const aboutEn = parse(read('content/about.toml'));
  const aboutZh = parse(read('content_zh/about.toml'));
  const servicesEn = parse(read('content/services.toml'));
  const servicesZh = parse(read('content_zh/services.toml'));

  assert.match(profile, /bottom-full mb-2\.5 left-0 w-full/);
  assert.match(profile, /getTooltipArrowStyle/);
  assert.match(datasets, /resolveDynamicProfileMetrics/);
  assert.match(homePage, /resolveDynamicProfileMetrics/);

  assert.equal(aboutEn.profile.metrics.some((m) => m.auto_source === 'first_author_count'), true);
  assert.equal(aboutZh.profile.metrics.some((m) => m.auto_source === 'first_author_count'), true);
  assert.equal(aboutEn.profile.metrics[0].value, '1,243');
  assert.equal(aboutEn.profile.metrics[1].value, '23');
  assert.equal(aboutZh.profile.metrics[0].value, '1,243');
  assert.equal(aboutZh.profile.metrics[1].value, '23');
  assert.match(read('content/bio.md'), /\*\*1,243\*\*[\s\S]*\*\*23\*\* \(Google Scholar\)/);
  assert.match(read('content_zh/bio.md'), /\*\*1,243次\*\*[\s\S]*\*\*23\*\* \(Google Scholar\)/);
  const enLabelMatch = String(servicesEn.review_service.verify_label || '').match(/^ORCID Record \((\d+) \/ (\d+)\)$/);
  const zhLabelMatch = String(servicesZh.review_service.verify_label || '').match(/^ORCID 审稿记录 \((\d+) 篇 \/ (\d+) 刊\)$/);
  assert.ok(enLabelMatch, `Unexpected EN ORCID verify_label: ${servicesEn.review_service.verify_label}`);
  assert.ok(zhLabelMatch, `Unexpected ZH ORCID verify_label: ${servicesZh.review_service.verify_label}`);
  assert.ok(Number(enLabelMatch[1]) >= 25, 'Expected at least 25 verified reviews in EN services');
  assert.ok(Number(zhLabelMatch[1]) >= 25, 'Expected at least 25 verified reviews in ZH services');
  assert.equal(Number(enLabelMatch[2]), servicesEn.review_service.journals.length);
  assert.equal(Number(zhLabelMatch[2]), servicesZh.review_service.journals.length);
  assert.ok(servicesEn.review_service.journals.length >= 10);
  assert.ok(servicesZh.review_service.journals.length >= 10);
});
