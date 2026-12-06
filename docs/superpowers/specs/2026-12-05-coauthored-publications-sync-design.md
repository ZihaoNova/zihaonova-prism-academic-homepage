# ORCID + OpenAlex Co-authored Publications Sync & Tab Design

**Date:** 2026-12-05  
**Scope:** Reproducible ORCID + OpenAlex sync pipeline (`scripts/sync-coauthored.mjs`), generated `content/coauthored.bib` archive, `Core Outputs / 代表性成果 (13)` default tab, and dedicated `Co-authored / 合作论文 (44)` tab in `Publications`.

---

## 1. Intent & Why

1. **Keep the default `Publications` view focused and scannable:** The user wants first-author / representative outputs (`7` journal articles + `1` authorized invention patent + `5` software copyrights = `13`) to remain the default view, labeled **`Core Outputs / 代表性成果 (13)`**.
2. **Showcase full peer-reviewed co-authored collaborations without bloating the main list:** Sync all verified co-authored journal articles (`44` formal peer-reviewed articles across 2019–2026) into a dedicated **`Co-authored / 合作论文 (44)`** tab.
3. **Zero preprints, zero homonyms, zero duplicates:**
   - ORCID (`0000-0002-7443-6515`) serves as the author-verified whitelist to eliminate OpenAlex homonym contamination (~25 unrelated `Zihao Huang` works in OpenAlex `A5035422964`).
   - Preprint DOIs (e.g., `10.2139/ssrn.*`, `10.48550/arxiv.*`, `10.1101/*`) and OpenAlex `preprint` works are strictly excluded.
   - ORCID groups that bundle a preprint DOI alongside a formal published DOI (e.g., `put-code: 235580339` carrying `10.2139/ssrn.4790089`, `10.2139/ssrn.4747910`, and `10.1016/j.jenvman.2024.121185`; plus 5 `journal-article` groups bundling SSRN DOIs) extract only the formal non-preprint DOI rather than discarding the entire group.
   - Papers already curated in `content/publications.bib` (`7` papers) are deduplicated by lowercase DOI and normalized title.

---

## 2. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| :--- | :--- | :--- | :--- |
| **A (Selected)** | Dedicated `content/coauthored.bib` synced by `scripts/sync-coauthored.mjs` + new `coauthored` tab in `PublicationsList.tsx` (`all` labeled `Core Outputs / 代表性成果`) | Reuses existing `parseBibTeX`, author highlighting, DOI clickable titles, search/year filter, Abstract toggle, and BibTeX copy; leaves `content/publications.bib` and homepage `featured_publications` untouched | **Adopted** |
| **B** | Sync into a custom `content/coauthored.json` with a separate React card renderer | Duplicates BibTeX formatting, author highlighting, and card UI logic | Rejected |
| **C** | Append co-authored papers directly into `content/publications.bib` with a BibTeX tag | Risks overwriting hand-curated fields (`previews`, `impact_factor`, `quartile`, `selected`) during sync and mixes `publications.bib` responsibilities | Rejected |

---

## 3. Architecture & Data Flow

1. **Whitelist + Enrichment Pipeline (`scripts/lib/coauthoredSync.mjs` & `scripts/sync-coauthored.mjs`):**
   - Reads ORCID ID (`0000-0002-7443-6515` from `content/config.toml` or `--orcid`) and existing DOIs/titles from `content/publications.bib`.
   - Reads ORCID works (`https://pub.orcid.org/v3.0/{orcid}/works` or `--orcid-file`).
   - For each ORCID group:
     - Extracts all `external-id-type === 'doi'` values, stripping preprint DOIs (`10.2139/ssrn.*`, `10.48550/arxiv.*`, `10.1101/*`, `10.21203/*`, `10.20944/preprints*`, `10.31219/osf.io*`, `10.22541/au.*`, `10.5194/egusphere*`).
     - Skips any DOI/title already present in `content/publications.bib`.
   - Enriches each candidate DOI from OpenAlex (`--openalex-file` cache + live OpenAlex author/DOI lookup):
     - Rejects OpenAlex works with `type === 'preprint'`, `'dataset'`, `'dissertation'`, `'erratum'`, or `'paratext'`.
     - Reconstructs full author list, journal (`primary_location.source.display_name` with ORCID fallback), issue year (preferring ORCID `publication-date.year` when available so publisher volume years match CV/publisher records), `volume`, `number` (issue), `pages`, `doi`, and `abstract` (from `abstract_inverted_index`).
   - Generates deterministic, collision-safe citation keys (`<firstAuthorLast><year><keyword>`) and writes `content/coauthored.bib`.

2. **Next.js Loading (`src/app/[slug]/page.tsx`, `src/app/page.tsx`, `src/components/pages/DynamicPageClient.tsx`):**
   - `PublicationPageConfig` adds optional `coauthored_source?: string`.
   - `content/publications.toml` and `content_zh/publications.toml` set `coauthored_source = "coauthored.bib"` (`content_zh` falls back automatically to `content/coauthored.bib` via `getBibtexContent`).
   - `PublicationsList` receives optional `coauthoredPublications?: Publication[]` (default `[]`).

3. **Frontend Tabs & UX (`src/components/publications/PublicationsList.tsx`, `src/lib/i18n/messages.ts`):**
   - Tabs when `showSectionTabs` is true:
     1. `Core Outputs` / `代表性成果` (`id: 'all'`, default, count = `13`) — shows 7 representative papers + `#patents` + `#software`.
     2. `Journal Articles` / `期刊论文` (`id: 'papers'`, count = `7`) — shows 7 representative papers.
     3. `Co-authored` / `合作论文` (`id: 'coauthored'`, shown when `coauthoredPublications.length > 0`, count = `44`) — shows the 44 peer-reviewed co-authored papers with Search + Year filter + subtle ORCID/OpenAlex verification note.
     4. `Authorized Invention Patents` / `授权发明专利` (`id: 'patents'`, count = `1`).
     5. `Software Copyrights` / `软件著作权` (`id: 'software'`, count = `5`).
   - Animation & Density:
     - Cap stagger delay (`Math.min(index, 6) * 0.04`) so switching to a 44-item tab feels instant rather than waiting 4+ seconds for bottom cards.
     - Keep `publications.bib` paper cards untouched (`p-6` with carousel and badges); render `coauthored` cards in matching rounded card language (`p-5`, no carousel, clickable DOI title, highlighted `Zihao Huang`, `DOI` / `Abstract` / `BibTeX` buttons).

---

## 4. Verification Criteria

- Unit tests (`tests/coauthored-sync.test.mjs`) pass for preprint filtering, bundled SSRN + journal DOI extraction, `publications.bib` deduplication, inverted-index abstract reconstruction, and `content/coauthored.bib` integrity (44 unique non-preprint DOIs, 0 overlap with `publications.bib`, `Zihao Huang` present in every entry).
- UI policy tests (`tests/publications-ip-policy.test.mjs`) pass for `Core Outputs`, `Co-authored`, bilingual labels, and section preservation.
- `npm run lint`, `node --test tests/*.test.mjs`, `npm run build`, and `npm run verify:export` (with and without `NEXT_PUBLIC_BASE_PATH`) all exit 0.
