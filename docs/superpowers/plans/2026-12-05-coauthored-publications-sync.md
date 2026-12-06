# ORCID + OpenAlex Co-authored Publications Sync Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans / TDD to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a reproducible ORCID + OpenAlex sync script (`scripts/sync-coauthored.mjs`) generating `content/coauthored.bib` (`44` verified non-preprint co-authored journal articles), rename the default `Publications` tab to `Core Outputs / 代表性成果 (13)`, and add a dedicated `Co-authored / 合作论文 (44)` tab with search and year filtering.

**Architecture:** Extract pure sync/dedup/BibTeX serialization logic into `scripts/lib/coauthoredSync.mjs` for Node unit testing, drive it via `scripts/sync-coauthored.mjs`, wire `coauthored_source = "coauthored.bib"` through `PublicationPageConfig` -> `DynamicPageClient` -> `PublicationsList`, and add compact `coauthored` rendering with capped stagger delay and localized labels.

**Tech Stack:** Node.js (ESM), Next.js 15 (`output: 'export'`), React 19, TypeScript, Tailwind CSS v4, `smol-toml`, `bibtex-parse-js`, `node --test`.

**Spec:** [2026-12-05-coauthored-publications-sync-design.md](file:///f:/CODE/JavaScript/PRISM/docs/superpowers/specs/2026-12-05-coauthored-publications-sync-design.md)

---

### Task 1: Refresh Full OpenAlex Cache with Abstracts & Publication Dates
- [ ] Run `openalex_cli.py` via `uv` to fetch `A5035422964` with `--select id,doi,title,publication_year,publication_date,type,primary_location,authorships,biblio,abstract_inverted_index` into scratch.
- [ ] Verify all 44 target DOIs are present and check abstract/journal coverage.

### Task 2: TDD Sync Helpers & `scripts/sync-coauthored.mjs`
- [ ] Write failing unit tests in `tests/coauthored-sync.test.mjs` covering:
  - `isPreprintDoi` / `extractCandidateDoisFromGroup` (rejects SSRN-only `10.2139/ssrn.5366304`, keeps `10.1016/j.jenvman.2024.121185` bundled inside `other`, keeps 5 `journal-article` entries with bundled SSRN DOIs)
  - `parseExistingBibInfo` deduplication against `content/publications.bib`
  - `reconstructAbstractFromInvertedIndex`
  - `serializeBibTeXEntry` brace balancing & citation key uniqueness
- [ ] Implement `scripts/lib/coauthoredSync.mjs` and `scripts/sync-coauthored.mjs`.
- [ ] Add `"sync:coauthored": "node scripts/sync-coauthored.mjs"` to `package.json`.
- [ ] Run sync against ORCID + OpenAlex cache to generate `content/coauthored.bib` (`44` entries) and verify tests pass.

### Task 3: Wire `coauthored_source` into TOML, Page Loaders, i18n, and `PublicationsList`
- [ ] Update `tests/publications-ip-policy.test.mjs` with expectations for `coreOutputsTab`, `coauthoredTab`, `coauthoredNotice`, `coauthoredPublications`, and `'coauthored'` section tab.
- [ ] Update `src/types/page.ts`, `content/publications.toml`, `content_zh/publications.toml`, `src/app/[slug]/page.tsx`, `src/app/page.tsx`, `src/components/pages/DynamicPageClient.tsx`.
- [ ] Update `src/lib/i18n/messages.ts` and `src/components/publications/PublicationsList.tsx` (`Core Outputs / 代表性成果 (13)` default tab, `Co-authored / 合作论文 (44)` tab with search + year filter + capped motion delay).
- [ ] Update `last_updated` in `content/config.toml` and `content_zh/config.toml`.

### Task 4: Full Verification
- [ ] Run `npm run lint`
- [ ] Run `node --test tests/*.test.mjs`
- [ ] Run `npm run build` & `npm run verify:export` (both root and `NEXT_PUBLIC_BASE_PATH="/zihaonova-prism-academic-homepage"`)
- [ ] Check `git status` and ensure no unintended files or test pollution remain.
