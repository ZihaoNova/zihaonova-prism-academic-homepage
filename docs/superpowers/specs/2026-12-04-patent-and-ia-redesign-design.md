# Patent Update & Information Architecture Redesign (Approach A)

**Date:** 2026-12-04  
**Scope:** Homepage News/Research Highlights integration, `Publications` Patents & Software section, `Projects` boundary cleanup, and bilingual content sync (`content/` & `content_zh/`).

---

## 1. Intent & Why

1. **Publish newly granted national invention patent:** Replace the placeholder patent record with the official authorized Chinese invention patent (`ZL 2022 1 1624705.1` / `CN 115797501 B`, granted `2026-10-23`, Certificate No. `第9353347号`) as the 1st authorized invention patent.
2. **Clarify site information architecture (Approach A):** Resolve the content duplication between `Research` (`/research`) and `Projects` (`/projects`) without adding an 8th top-level navigation item:
   - **Research (`/research`)**: Core research directions & methodological pillars (`research.toml`).
   - **Projects (`/projects`)**: Funded research grants & project collaborations (`projects.toml`), removing duplicated `Research Themes` and migrated IP items.
   - **Publications (`/publications`)**: Academic & technical outputs — existing journal papers (`publications.bib`) visually untouched, plus dedicated `#patents` and `#software` sections below (`publications.toml`).
   - **Homepage (`/`)**: Announce the newly granted patent via a pinned `PATENT` item in `News` linking directly to `/publications#patents`, keep `About` (`bio.md`) aligned, and source the homepage 3-card showcase (`Research Highlights`) directly from `research.toml` pillars instead of duplicating `projects.toml`.

---

## 2. Goals, Non-Goals & Constraints

### Goals
- Eliminate duplicate maintenance of the 3 core research themes across `research.toml` and `projects.toml` (both `content/` and `content_zh/`).
- Surface the newly granted invention patent cleanly on `/` via `News` (zero visual clutter) with one-click deep-linking to `/publications#patents`.
- Present full official patent metadata (title, inventors with `Zihao Huang` / `黄子豪` highlighted, `ZL 2022 1 1624705.1`, `CN 115797501 B`, patentee, application & authorization dates) in `#patents`.
- Keep all existing automated tests (`node --test tests/*.test.mjs`) and static export verification (`scripts/verify-export.mjs`) passing.

### Non-Goals
- **Do not** alter the visual styling, card layout, carousel, badges, search bar, or filter UI of the journal paper list in `src/components/publications/PublicationsList.tsx` (explicit user constraint: *"Publications里的样式不要改动太大，尤其是论文部分"*).
- **Do not** add a new top-level `Patents` tab to `navigation` in `config.toml`.
- **Do not** modify the 3-metric academic summary box (`Citations`, `h-index`, `1st-Author SCI`) in `src/components/home/Profile.tsx`.
- **Do not** fabricate individual registration numbers for the 5 software copyrights; migrate the existing grouped summary card cleanly from `projects.toml` to `publications.toml` (`[[software]]`).

### Constraints
- `content/publications.bib` stays strictly for BibTeX journal/conference papers; patents and software copyrights live in `content/publications.toml` and `content_zh/publications.toml` for clean bilingual metadata.
- All internal links must support Next.js static export (`output: 'export'`) and optional `NEXT_PUBLIC_BASE_PATH` (verified by `scripts/verify-export.mjs`).

---

## 3. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| :--- | :--- | :--- | :--- |
| **A (Selected)** | `Research` = directions; `Projects` = grants only; `Publications` = papers + `#patents` & `#software` below | Cleanest academic taxonomy (Directions -> Funding -> Outputs); zero extra nav items | **Adopted** |
| **B** | `Research` = directions; `Projects` = grants + IP | Smaller code diff, but mixes funding grants and IP outputs under `Projects` | Rejected |
| **C** | Patents in `Publications`; software copyrights in `Services & Tools` | Fits tool workflows, but splits patents and software copyrights across two pages | Rejected |

---

## 4. Detailed Design

### 4.1 Authorized Patent Data (Verified from Certificate PDF)
- **Title (zh):** `一种结合森林干扰与恢复事件的时间序列林龄制图方法`
- **Title (en, builder/designer call aligned with IEEE TGRS 2023):** `A Method for Time-Series Forest Age Mapping Combining Forest Disturbance and Recovery Events`
- **Patent No.:** `ZL 2022 1 1624705.1`
- **Announcement / Publication No.:** `CN 115797501 B`
- **Certificate No.:** `第9353347号` (`No. 9353347`)
- **Patentee:** `浙江农林大学` / `Zhejiang A&F University`
- **Inventors:** `["黄子豪", "杜华强", "李雪建", "毛方杰"]` / `["Zihao Huang", "Huaqiang Du", "Xuejian Li", "Fangjie Mao"]` (Primary inventor)
- **Application Date:** `2022-12-16` (`2022年12月16日`)
- **Grant / Announcement Date:** `2026-10-23` (`2026年10月23日`)

### 4.2 Homepage (`/`) & `News` Deep-Link Handling
1. **`content/news.toml` & `content_zh/news.toml`:** Prepend the patent announcement at the top:
   - `en`: `date = "2026-10"`, `tag = "PATENT"`, `content = "Authorized Chinese invention patent: A Method for Time-Series Forest Age Mapping Combining Forest Disturbance and Recovery Events (ZL 2022 1 1624705.1)."`, `link = "/publications#patents"`
   - `zh`: `date = "2026-10"`, `tag = "专利"`, `content = "第一发明人国家发明专利《一种结合森林干扰与恢复事件的时间序列林龄制图方法》（ZL 2022 1 1624705.1）获授权公告。"`, `link = "/publications#patents"`
2. **`src/components/home/News.tsx`:** Currently renders all `item.link` values as `<a href={item.link} target="_blank" rel="noopener noreferrer">`. Update it so internal paths (`item.link.startsWith('/')`) render via Next.js `<Link href={item.link} prefetch={true}>` in the same tab (preserving `basePath` compatibility during static export), while external URLs keep `target="_blank" rel="noopener noreferrer"`.
3. **Homepage Research Highlights (`content/about.toml`, `content_zh/about.toml`, `src/app/page.tsx`, `src/components/home/FeaturedProjects.tsx`):**
   - Replace the `featured_projects` section config in `about.toml` / `content_zh/about.toml`:
     - `en`: `id = "research_highlights"`, `type = "research"`, `source = "research.toml"`, `title = "Research Highlights"`, `limit = 3`
     - `zh`: `id = "research_highlights"`, `type = "research"`, `source = "research.toml"`, `title = "核心研究方向"`, `limit = 3`
   - In `src/app/page.tsx` (`processSections`): add `case 'research'` that loads `ResearchPageConfig` from `research.toml` and maps `pillars.slice(0, section.limit || 3)` into the 3-card showcase data (mapping `pillar.id`, `pillar.title`, `pillar.phase` -> `role`, `pillar.image`, `pillar.caption || pillar.overview` -> `summary`, `pillar.tags`, and target route `/research/#${pillar.id}`). Keep existing `case 'projects'` intact for backward compatibility if any config still specifies `type = "projects"`.
   - In `src/components/home/HomePageClient.tsx` & `src/components/home/FeaturedProjects.tsx`: support passing `viewAllHref` (e.g. `/research` when `type === 'research'`, `/#research` in `enableOnePageMode`) and per-item `href` (defaulting to `/projects/#...` when absent) so the card grid component is reused without duplicating markup.
4. **`content/bio.md` & `content_zh/bio.md` + `config.toml`:**
   - Keep the existing `1 authorized Chinese invention patent as primary inventor` / `以第一发明人获授权国家发明专利1项` phrasing (optionally enrich parenthetically with patent title/number only if concise; design decision: keep `bio.md` concise as-is, and update `last_updated` in `content/config.toml` and `content_zh/config.toml` when implemented).

### 4.3 `Publications` (`/publications`) Extension
1. **Data Schema (`src/types/page.ts`, `content/publications.toml`, `content_zh/publications.toml`):**
   - Extend `PublicationPageConfig` with optional fields:
     - `patents_title?: string`
     - `patents?: PatentItem[]` (`id`, `title`, `inventors: string[]`, `patent_number`, `publication_number?`, `certificate_number?`, `patentee?`, `application_date?`, `grant_date`, `status?`, `summary?`, `url?`, `tags?`)
     - `software_title?: string`
     - `software?: SoftwareItem[]` (`id`, `title`, `developers?: string[]`, `registration_number?`, `date?`, `status?`, `summary?`, `url?`, `tags?`)
   - Populate `content/publications.toml` and `content_zh/publications.toml` with:
     - 1 entry in `[[patents]]` (`id = "patent-forest-age-2026"`, official PDF details above).
     - 1 grouped summary entry in `[[software]]` (`id = "software-copyrights-5"`, migrated from the existing `software-placeholder` in `projects.toml`, noting 5 registered software copyrights pending individual registration numbers).
2. **UI Rendering (`src/components/publications/PublicationsList.tsx` & `src/lib/i18n/messages.ts`):**
   - **Journal papers block (lines 71–352 of `PublicationsList.tsx`) remains untouched** — same header, search input, filter collapse panel, and paper card layout.
   - Directly below the paper cards container (`<div className="space-y-6">`), conditionally render:
     - `<section id="patents" className="mt-12 scroll-mt-24">` when `config.patents && config.patents.length > 0`
     - `<section id="software" className="mt-10 scroll-mt-24">` when `config.software && config.software.length > 0`
   - Visual styling matches the paper cards verbatim: `bg-white dark:bg-neutral-900 p-6 rounded-xl shadow-sm border border-neutral-200 dark:border-neutral-800 hover:shadow-md transition-all duration-200`, `text-lg font-semibold text-primary`, inventor list with `Zihao Huang` / `黄子豪` highlighted in `font-semibold text-accent` (matching `Author` highlighting), and neutral pill badges (`bg-neutral-100 dark:bg-neutral-800`) for patent number, publication number, and grant date.
   - Include localized UI labels in `src/lib/i18n/messages.ts` (e.g., `patentsTitle`, `softwareTitle`, `patentNumber`, `grantDate`, `applicationDate`, `patentee`, `certificateNumber`).
   - Note: `src/app/page.tsx` one-page mode also passes `pageConfig` to `PublicationsList` with `embedded={true}`, so patents/software render consistently in both multi-page and one-page modes.

### 4.4 `Projects` (`/projects`) Cleanup
1. **`content/projects.toml` & `content_zh/projects.toml`:**
   - Remove the 3 duplicated `Research Themes` items (`forest-carbon`, `forest-age`, `lucc-simulation`) and the `themes` category.
   - Remove `patent-placeholder` and `software-placeholder` and the `ip` category (now hosted under `publications.toml`).
   - Keep `grants` (`Funded Grants` / `科研课题`) and update `description` in both locales to reflect that `/projects` focuses on funded research grants and project collaborations.
2. **`src/components/pages/ProjectsPage.tsx`:**
   - Change `categoryTabs.length > 0` to `categoryTabs.length > 1` for rendering the category filter pill row, so when only 1 category (`grants`) has items, the page does not display redundant `All (1) | Funded Grants (1)` filter pills.

---

## 5. Builder Calls & Open Details Left to Builder

- **Builder Calls (confirmed in this design):**
  - English translation of the patent title aligned with the author's IEEE TGRS 2023 terminology (`A Method for Time-Series Forest Age Mapping Combining Forest Disturbance and Recovery Events`).
  - `HomePageClient.tsx` / `FeaturedProjects.tsx` reuse a single card-grid component via props rather than creating a duplicate `FeaturedResearch.tsx` component.
  - Hide the category filter pill bar in `ProjectsPage.tsx` when `<= 1` non-empty category exists.
- **Left to Builder during implementation/planning:**
  - Exact i18n key names in `src/lib/i18n/messages.ts`.
  - Exact unit/content test additions in `tests/` (e.g., validating `patents`/`software` parsing in `publications.toml` and verifying `News` internal link handling).
  - Running `pnpm run test:node`, `pnpm run lint`, `pnpm run build`, and `pnpm run verify:export` after implementation.
