# Patent Update & Information Architecture Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish the newly granted Chinese invention patent (`ZL 2022 1 1624705.1`) via homepage `News` + `/publications/#patents`, and cleanly separate `Research` (directions), `Projects` (funded grants), and `Publications` (papers + patents + software copyrights) across both English and Chinese locales.

**Architecture:** Rewire the homepage 3-card showcase to read `research.toml` pillars directly instead of duplicating `Research Themes` inside `projects.toml`, add internal route support to `News.tsx`, extend `PublicationPageConfig` and `PublicationsList.tsx` to render `#patents` and `#software` sections below the untouched journal paper list, and remove duplicated themes/IP items from `projects.toml` while hiding redundant single-category filter pills in `ProjectsPage.tsx`.

**Tech Stack:** Next.js 15 (`output: 'export'`, `trailingSlash: true`), React 19, TypeScript, Tailwind CSS v4, Framer Motion, `smol-toml`, Node built-in test runner (`node --test`).

**Spec:** [2026-12-04-patent-and-ia-redesign-design.md](file:///f:/CODE/JavaScript/PRISM/docs/superpowers/specs/2026-12-04-patent-and-ia-redesign-design.md)

## Global Constraints

- Do not alter the visual styling, card layout, carousel, badges, search bar, or filter UI of the journal paper list in `src/components/publications/PublicationsList.tsx`.
- Do not add an 8th top-level navigation item (`Patents`) to `navigation` in `content/config.toml` or `content_zh/config.toml`.
- Do not modify the 3-metric academic summary box (`Citations`, `h-index`, `1st-Author SCI`) in `src/components/home/Profile.tsx`.
- Keep `content/publications.bib` strictly for BibTeX papers; store patents and software copyrights in `content/publications.toml` and `content_zh/publications.toml`.
- Do not fabricate individual registration numbers for the 5 software copyrights; preserve the grouped summary card migrated from `projects.toml`.
- All internal URLs and static assets must pass `scripts/verify-export.mjs` (both with empty `NEXT_PUBLIC_BASE_PATH` and prefixed `NEXT_PUBLIC_BASE_PATH`) and `node --test tests/*.test.mjs`.

## Review Focus

- **Internal vs. external links in `News.tsx`:** Internal links starting with `/` (e.g. `/publications/#patents`) must use Next.js `<Link href={item.link}>` in the same tab so `basePath` is handled during static export, while `http(s)://` links must continue opening in `target="_blank" rel="noopener noreferrer"`.
- **Static export URL resolution for hash routes:** Links like `/publications/#patents` and `/research/#pillar-forest-age` must resolve against `out/<route>/index.html` in `scripts/verify-export.mjs` without failing `localTarget()`.
- **Preservation of `PublicationsList.tsx` paper cards and carousel tests:** Appending `#patents` and `#software` below the paper list must keep `tests/publication-carousel-policy.test.mjs` passing unchanged.
- **Single-category Projects view:** When `projects.toml` only has `grants` items, `ProjectsPage.tsx` must suppress the single-tab filter bar (`categoryTabs.length > 1`) without breaking multi-category filtering if grants/collaborations are expanded later.
- **Graceful handling of optional patent/software fields and bilingual inventor highlighting:** `PublicationsList.tsx` must render cleanly when `patents` or `software` is absent/empty, and highlight both `"Zihao Huang"` and `"黄子豪"` in inventor lists without hardcoding a single locale.

---

### Task 1: Homepage `News` Internal Routing & `Research Highlights` Decoupling

**Files:**
- Modify: `src/components/home/News.tsx`
- Modify: `src/types/page.ts`
- Modify: `src/components/home/FeaturedProjects.tsx`
- Modify: `src/components/home/HomePageClient.tsx`
- Modify: `src/app/page.tsx`
- Test: `tests/home-ia-policy.test.mjs`

**Interfaces:**
- Consumes: `ResearchPageConfig`, `ResearchPillarItem` (`src/types/page.ts`)
- Produces:
  - `ProjectItem.href?: string` in `src/types/page.ts`
  - `FeaturedProjectsProps` with optional `viewAllHref?: string` in `src/components/home/FeaturedProjects.tsx`
  - `SectionConfig` in `src/app/page.tsx` and `src/components/home/HomePageClient.tsx` supporting `type: 'markdown' | 'publications' | 'list' | 'projects' | 'research'` and `viewAllHref?: string`

- [ ] **Step 1: Write the failing policy test in `tests/home-ia-policy.test.mjs`**

```js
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/home-ia-policy.test.mjs`
Expected: FAIL because `News.tsx` does not import `next/link` and `page.tsx` does not handle `case 'research'`.

- [ ] **Step 3: Implement `News.tsx` internal link routing and `research` highlights support**

1. In `src/components/home/News.tsx`: import `Link` from `'next/link'`. When `item.link` is present and `item.link.startsWith('/')`, render `<Link href={item.link} prefetch={true} className="text-sm text-neutral-700 hover:text-accent transition-colors duration-200">{item.content}</Link>`; otherwise keep `<a href={item.link} target="_blank" rel="noopener noreferrer" ...>`.
2. In `src/types/page.ts`: add optional `href?: string;` to `ProjectItem`.
3. In `src/components/home/FeaturedProjects.tsx`: add `viewAllHref?: string;` to `FeaturedProjectsProps`, compute `const resolvedViewAllHref = viewAllHref || (enableOnePageMode ? '/#projects' : '/projects');`, and compute card `href` as `project.href || (enableOnePageMode ? '/#projects' : \`/projects/#${encodeURIComponent(project.id)}\`)`.
4. In `src/app/page.tsx`: extend `SectionConfig['type']` with `'research'` and `viewAllHref?: string;`. In `processSections`, add `case 'research':` loading `ResearchPageConfig` from `section.source || 'research.toml'`, mapping `pillars.slice(0, section.limit || 3)` to `ProjectItem[]` (`id: pillar.id`, `title: pillar.title`, `category: 'research'`, `role: pillar.phase`, `image: pillar.image`, `summary: pillar.caption || pillar.overview`, `tags: pillar.tags`, `href: \`/research/#${encodeURIComponent(pillar.id)}\``), and setting `viewAllHref: '/research'`. Keep `case 'projects':` intact.
5. In `src/components/home/HomePageClient.tsx`: extend `SectionConfig['type']` with `'research'` and `viewAllHref?: string;`, and render `FeaturedProjects` for both `case 'projects'` and `case 'research'` (when `section.type === 'research'`, resolve `viewAllHref={data.enableOnePageMode ? '/#research' : (section.viewAllHref || '/research')}` and remap each project's `href` to `'/#research'` when `data.enableOnePageMode` is true).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/home-ia-policy.test.mjs`
Expected: PASS (2 passing tests).

- [ ] **Step 5: Commit**

```bash
git add tests/home-ia-policy.test.mjs src/components/home/News.tsx src/types/page.ts src/components/home/FeaturedProjects.tsx src/components/home/HomePageClient.tsx src/app/page.tsx
git commit -m "feat(home): support internal news links and research highlights section"
```

---

### Task 2: `Publications` Patents & Software Types, i18n Labels, and Section UI

**Files:**
- Modify: `src/types/page.ts`
- Modify: `src/lib/i18n/messages.ts`
- Modify: `src/components/publications/PublicationsList.tsx`
- Test: `tests/publications-ip-policy.test.mjs`

**Interfaces:**
- Produces:
  - `PatentItem` and `SoftwareItem` interfaces in `src/types/page.ts`
  - `PublicationPageConfig` optional fields: `patents_title?: string`, `patents?: PatentItem[]`, `software_title?: string`, `software?: SoftwareItem[]`
  - `LocaleMessages['publications']` keys: `patentsTitle`, `softwareTitle`, `patentNumber`, `publicationNumber`, `certificateNumber`, `grantDate`, `applicationDate`, `patentee`, `registrationNumber`, `viewRecord`

- [ ] **Step 1: Write the failing test in `tests/publications-ip-policy.test.mjs`**

```js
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
    assert.equal((messages.match(new RegExp(`${key}:`, 'g')) ?? []).length, 3, `Expected 3 occurrences of ${key} (interface, en, zh)`);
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/publications-ip-policy.test.mjs`
Expected: FAIL because `PatentItem`, `SoftwareItem`, and `#patents` are not yet defined.

- [ ] **Step 3: Add types, i18n labels, and quiet `#patents` / `#software` sections to `PublicationsList.tsx`**

1. In `src/types/page.ts`: define `PatentItem` (`id`, `title`, `inventors: string[]`, `patent_number`, `publication_number?`, `certificate_number?`, `patentee?`, `application_date?`, `grant_date`, `status?`, `summary?`, `url?`, `tags?`) and `SoftwareItem` (`id`, `title`, `developers?: string[]`, `registration_number?`, `date?`, `status?`, `summary?`, `url?`, `tags?`), and add `patents_title?: string`, `patents?: PatentItem[]`, `software_title?: string`, `software?: SoftwareItem[]` to `PublicationPageConfig`.
2. In `src/lib/i18n/messages.ts`: add `patentsTitle`, `softwareTitle`, `patentNumber`, `publicationNumber`, `certificateNumber`, `grantDate`, `applicationDate`, `patentee`, `registrationNumber`, `viewRecord` to `LocaleMessages['publications']`, `en`, and `zh`.
3. In `src/components/publications/PublicationsList.tsx`:
   - Leave lines 71–352 (header, search/filters, and journal paper cards) completely untouched.
   - Below the `<div className="space-y-6">...</div>` papers list, render:
     - `<section id="patents" className="mt-12 scroll-mt-24">` when `config.patents && config.patents.length > 0`, displaying heading (`config.patents_title || messages.publications.patentsTitle`) and cards styled identically to paper cards (`bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-md transition-all duration-200`), with title, inventor list highlighting `"Zihao Huang"` and `"黄子豪"` (`font-semibold text-accent`), metadata pill badges (`patent_number`, `publication_number`, `grant_date`, `status`), optional `patentee` / `application_date` / `certificate_number` line, `summary`, and optional external link button.
     - `<section id="software" className="mt-10 scroll-mt-24">` when `config.software && config.software.length > 0`, displaying heading (`config.software_title || messages.publications.softwareTitle`) and matching cards.

- [ ] **Step 4: Run tests to verify both new and existing publication tests pass**

Run: `node --test tests/publications-ip-policy.test.mjs tests/publication-carousel-policy.test.mjs`
Expected: PASS (all tests in both files pass).

- [ ] **Step 5: Commit**

```bash
git add tests/publications-ip-policy.test.mjs src/types/page.ts src/lib/i18n/messages.ts src/components/publications/PublicationsList.tsx
git commit -m "feat(publications): render patents and software sections below papers"
```

---

### Task 3: `ProjectsPage` Single-Category Filter Bar Cleanup

**Files:**
- Modify: `src/components/pages/ProjectsPage.tsx:284-315`
- Test: `tests/projects-ia-policy.test.mjs`

**Interfaces:**
- Consumes: `ProjectsPageConfig` (`src/types/page.ts`)

- [ ] **Step 1: Write the failing test in `tests/projects-ia-policy.test.mjs`**

```js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('ProjectsPage hides redundant category pills when one or zero categories have items', () => {
  const projectsPage = read('src/components/pages/ProjectsPage.tsx');
  assert.match(projectsPage, /categoryTabs\.length\s*>\s*1/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/projects-ia-policy.test.mjs`
Expected: FAIL (`ProjectsPage.tsx` currently checks `categoryTabs.length > 0`).

- [ ] **Step 3: Update `ProjectsPage.tsx` line 285 to `categoryTabs.length > 1`**

Edit `src/components/pages/ProjectsPage.tsx` so the category filter pill bar renders only when `categoryTabs.length > 1`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/projects-ia-policy.test.mjs`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add tests/projects-ia-policy.test.mjs src/components/pages/ProjectsPage.tsx
git commit -m "fix(projects): hide category filter bar when at most one category exists"
```

---

### Task 4: Bilingual Content Updates & Boundary Cleanup (`content/` & `content_zh/`)

**Files:**
- Modify: `content/news.toml`
- Modify: `content_zh/news.toml`
- Modify: `content/about.toml`
- Modify: `content_zh/about.toml`
- Modify: `content/publications.toml`
- Modify: `content_zh/publications.toml`
- Modify: `content/projects.toml`
- Modify: `content_zh/projects.toml`
- Modify: `content/config.toml`
- Modify: `content_zh/config.toml`
- Modify: `tests/projects-ia-policy.test.mjs`

**Interfaces:**
- Consumes: `NewsItem`, `SectionConfig` (`type = "research"`), `PatentItem`, `SoftwareItem`, `ProjectsPageConfig`

- [ ] **Step 1: Add failing content verification tests to `tests/projects-ia-policy.test.mjs`**

Append tests to `tests/projects-ia-policy.test.mjs` using `smol-toml` `parse(...)` asserting:
1. Both `content/news.toml` and `content_zh/news.toml` have a `2026-10` item linking to `'/publications/#patents'` and mentioning `ZL 2022 1 1624705.1`.
2. Both `content/about.toml` and `content_zh/about.toml` have a `type === 'research'` section with `source === 'research.toml'` and no `type === 'projects'` section.
3. Both `content/publications.toml` and `content_zh/publications.toml` contain `patents` with `patent_number === 'ZL 2022 1 1624705.1'`, `publication_number === 'CN 115797501 B'`, and `software` with `id === 'software-copyrights-5'`.
4. Both `content/projects.toml` and `content_zh/projects.toml` contain no `category === 'themes'` or `category === 'ip'` items, and `categories` no longer includes `'themes'` or `'ip'`.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/projects-ia-policy.test.mjs`
Expected: FAIL because content TOML files still contain the old structure.

- [ ] **Step 3: Update all bilingual TOML content files**

1. **`content/news.toml` & `content_zh/news.toml`:** Prepend:
   - `en`: `date = "2026-10"`, `tag = "PATENT"`, `content = "Authorized Chinese invention patent: A Method for Time-Series Forest Age Mapping Combining Forest Disturbance and Recovery Events (ZL 2022 1 1624705.1)."`, `link = "/publications/#patents"`
   - `zh`: `date = "2026-10"`, `tag = "专利"`, `content = "第一发明人国家发明专利《一种结合森林干扰与恢复事件的时间序列林龄制图方法》（ZL 2022 1 1624705.1）获授权公告。"`, `link = "/publications/#patents"`
2. **`content/about.toml` & `content_zh/about.toml`:** Replace the `featured_projects` section with `id = "research_highlights"`, `type = "research"`, `title = "Research Highlights"` (`"核心研究方向"`), `source = "research.toml"`, `limit = 3`.
3. **`content/publications.toml` & `content_zh/publications.toml`:** Add `[[patents]]` (`id = "patent-forest-age-2026"`, exact certificate data from spec Section 4.1) and `[[software]]` (`id = "software-copyrights-5"`, migrated grouped summary card for the 5 registered software copyrights).
4. **`content/projects.toml` & `content_zh/projects.toml`:** Remove `themes` and `ip` categories and their 5 items (`forest-carbon`, `forest-age`, `lucc-simulation`, `patent-placeholder`, `software-placeholder`), keeping `grants` (`Funded Grants` / `科研课题`) and updating `description` to match the focused grants scope.
5. **`content/config.toml` & `content_zh/config.toml`:** Update `last_updated` to `"December 4, 2026"` / `"2026年12月4日"`.

- [ ] **Step 4: Run all Node unit & content tests**

Run: `node --test tests/*.test.mjs`
Expected: PASS across all test files including `tests/repository-content.test.mjs` and `tests/projects-ia-policy.test.mjs`.

- [ ] **Step 5: Commit**

```bash
git add content/ content_zh/ tests/projects-ia-policy.test.mjs
git commit -m "content: publish granted invention patent and separate research, projects, and ip"
```

---

### Task 5: Full Build, Export Verification & Visual Inspection

**Files:**
- Verify only (no source edits unless a verification check uncovers a bug)

- [ ] **Step 1: Run ESLint and Node test suite**

Run: `pnpm run lint; pnpm run test:node`
Expected: Zero ESLint errors and all `tests/*.test.mjs` passing.

- [ ] **Step 2: Run production static export build and `verify:export`**

Run: `pnpm run build; pnpm run verify:export`
Expected: Build completes cleanly and `verify-export.mjs` exits 0 with all required routes (`index.html`, `research/index.html`, `projects/index.html`, `publications/index.html`, etc.) and assets verified.

- [ ] **Step 3: Verify `NEXT_PUBLIC_BASE_PATH` prefixed export**

Run (in PowerShell): `$env:NEXT_PUBLIC_BASE_PATH="/zihaonova-prism-academic-homepage"; pnpm run build; pnpm run verify:export; Remove-Item Env:NEXT_PUBLIC_BASE_PATH`
Expected: Prefixed static export builds and `verify-export.mjs` exits 0 (confirming `/publications/#patents` and `/research/#...` resolve under `basePath`).

- [ ] **Step 4: Visual check via local dev/preview + Chrome DevTools (if available)**

Inspect `/`, `/publications`, `/projects`, and `/research` in both English/Chinese and light/dark themes to confirm `#patents` anchor scrolling, News link styling, and unchanged journal paper cards.
