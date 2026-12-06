# Profile Personal Note Easter Egg (Option A) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a restrained, TOML-configured Capricorn × INFJ interactive popover (`♑ 科研之外` / `♑ Off the Record`) below Research Interests in the homepage `Profile` sidebar.

**Architecture:** Extract personal-note validation into a pure ESM helper (`src/lib/personalNote.mjs`) consumed by `src/app/page.tsx` when loading `content/about.toml` and `content_zh/about.toml`, thread the normalized object through `HomePageClient.tsx` to `Profile.tsx`, and encapsulate the trigger pill, upward Framer Motion popover, Capricornus SVG, and outside-click/`Escape` dismissal inside a focused `PersonalNotePopover.tsx` component.

**Tech Stack:** Next.js 15 (static export), React 19, TypeScript, Tailwind CSS v4, Framer Motion, `smol-toml`, Node built-in test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-06-profile-personal-note-easter-egg-design.md`

## Global Constraints

- Reuse PRISM's existing Deep Navy (`primary`) & Warm Gold (`accent` / `#b6802b` / `#e4b976`) design tokens across both light and dark themes; add zero new dependencies.
- Keep `content/bio.md`, `content_zh/bio.md`, avatar container layout, navigation, and `Footer.tsx` untouched.
- Hide the easter egg completely in print media (`print:hidden`) and render nothing when `[profile.personal_note]` is absent or incomplete.
- Support both root builds and GitHub Pages subpath builds (`NEXT_PUBLIC_BASE_PATH=/zihaonova-prism-academic-homepage`).
- Exact default copy from spec:
  - ZH: `trigger_label = "科研之外"`, `badge = "摩羯座 · INFJ"`, `quote = "偏爱慢变量与长周期——森林年轮如此，科研与相处亦然。慢热，但始终欢迎认真、深入的交流。"`, `tags = ["长期主义", "深度讨论", "林间与遥感"]`.
  - EN: `trigger_label = "Off the Record"`, `badge = "Capricorn · INFJ"`, `quote = "Drawn to slow variables and long horizons—in forest dynamics as in life. Quiet at first, always open to thoughtful conversations."`, `tags = ["Long-horizon", "Deep talks", "Forests & RS"]`.

## Review Focus

- Missing, empty, or whitespace-only `[profile.personal_note]` (`trigger_label`, `badge`, or `quote`) must normalize to `null` and render nothing rather than an empty pill or broken card.
- Omitted/blank `symbol` must default to `"♑"`, and empty/whitespace-only entries in `tags` must be stripped so empty pills never appear.
- Opening the popover must dismiss cleanly via trigger re-click, close button, outside pointer click (`mousedown` / `pointerdown`), and `Escape` key without leaking listeners.
- Locale switches (`en` ↔ `zh`) must cleanly display localized copy from `content/about.toml` and `content_zh/about.toml` with zero hardcoded personal text in React components.
- Popover positioning must open upward (`bottom-full mb-2.5`) bounded to the sidebar width (`left-0 w-full`) so it avoids clipping below the sticky sidebar on laptops or overflowing horizontally on narrow mobile screens, and wrapper must carry `print:hidden`.

---

### Task 1: Data Model, Normalizer, Bilingual TOML Config, and Homepage Wiring

**Files:**
- Create: `src/lib/personalNote.mjs`
- Modify: `src/types/page.ts`
- Modify: `content/about.toml`
- Modify: `content_zh/about.toml`
- Modify: `src/app/page.tsx:147-251`
- Modify: `src/components/home/HomePageClient.tsx:42-78`
- Create: `tests/personal-note.test.mjs`

**Interfaces:**
- Produces:
  - `ProfilePersonalNote` interface in `src/types/page.ts`: `{ symbol: string; trigger_label: string; badge: string; quote: string; tags: string[] }` (with raw input allowing optional `symbol?: string` and `tags?: string[]`).
  - `normalizePersonalNote(raw: unknown): ProfilePersonalNote | null` in `src/lib/personalNote.mjs`.
  - `HomePageLocaleData.personalNote?: ProfilePersonalNote | null` in `src/components/home/HomePageClient.tsx`.

- [ ] **Step 1: Write the failing tests for normalization, TOML content, and page wiring**

Create `tests/personal-note.test.mjs` covering:
- `normalizePersonalNote(undefined)` / `null` / `{}` / missing `trigger_label` / whitespace-only `quote` / whitespace-only `badge` all return `null`.
- Valid input trims fields, defaults missing/blank `symbol` to `'♑'`, strips empty/non-string `tags`, and preserves non-empty trimmed tags.
- `content/about.toml` and `content_zh/about.toml` each parse cleanly via `smol-toml` and normalize via `normalizePersonalNote` to the exact spec strings (`Off the Record` / `Capricorn · INFJ` / 3 tags and `科研之外` / `摩羯座 · INFJ` / 3 tags).
- `src/app/page.tsx` imports `normalizePersonalNote` and passes `personalNote` into `HomePageLocaleData`; `src/components/home/HomePageClient.tsx` threads `personalNote={data.personalNote}` to `<Profile />`.

- [ ] **Step 2: Run the new test file to verify it fails**

Run: `node --test tests/personal-note.test.mjs`
Expected: FAIL (`Cannot find module '../src/lib/personalNote.mjs'`).

- [ ] **Step 3: Implement `normalizePersonalNote` and `ProfilePersonalNote` type**

- Create `src/lib/personalNote.mjs` exporting `normalizePersonalNote(raw)` with JSDoc `@typedef` / `@param` / `@returns` annotations matching `src/lib/sitePath.mjs` conventions:
  - Returns `null` if `raw` is not a non-null object or if trimmed `trigger_label`, `badge`, or `quote` is empty.
  - Defaults trimmed `symbol` to `'♑'` when omitted or blank.
  - Filters `tags` (if array) to trimmed non-empty strings, defaulting to `[]`.
- Add `ProfilePersonalNote` interface in `src/types/page.ts`:
  ```ts
  export interface ProfilePersonalNote {
      symbol: string;
      trigger_label: string;
      badge: string;
      quote: string;
      tags: string[];
  }
  ```

- [ ] **Step 4: Add `[profile.personal_note]` to `content/about.toml` and `content_zh/about.toml` and wire `page.tsx` / `HomePageClient.tsx`**

- Append `[profile.personal_note]` under `[profile]` in `content/about.toml` and `content_zh/about.toml` with the exact bilingual copy pinned in Global Constraints.
- In `src/app/page.tsx`, import `normalizePersonalNote` from `@/lib/personalNote.mjs`, read `aboutConfig?.profile?.personal_note`, normalize it to `personalNote`, and include `personalNote` in the returned `HomePageLocaleData`.
- In `src/components/home/HomePageClient.tsx`, import `ProfilePersonalNote` from `@/types/page`, add `personalNote?: ProfilePersonalNote | null` to `HomePageLocaleData`, and pass `personalNote={data.personalNote}` to `<Profile />` (temporarily declare optional `personalNote?: ProfilePersonalNote | null` on `ProfileProps` in `src/components/home/Profile.tsx` so TypeScript stays valid).

- [ ] **Step 5: Run tests to verify Task 1 passes**

Run: `node --test tests/personal-note.test.mjs`
Expected: PASS for all Task 1 tests.

- [ ] **Step 6: Commit Task 1 (optional or combined with Task 2 after approval)**

Commit spec, plan, normalizer, types, bilingual TOML, and page wiring.

---

### Task 2: `PersonalNotePopover` Component, `Profile.tsx` Integration, and Full Verification

**Files:**
- Create: `src/components/home/PersonalNotePopover.tsx`
- Modify: `src/components/home/Profile.tsx:134-155,533-545`
- Modify: `tests/personal-note.test.mjs`

**Interfaces:**
- Consumes: `ProfilePersonalNote` from `src/types/page.ts`, `useMessages` from `src/lib/i18n/useMessages.ts` (`messages.projects.close` for close button `aria-label`).
- Produces: `default export function PersonalNotePopover({ personalNote }: { personalNote: ProfilePersonalNote })` in `src/components/home/PersonalNotePopover.tsx`.

- [ ] **Step 1: Add failing UI/accessibility policy tests in `tests/personal-note.test.mjs`**

Extend `tests/personal-note.test.mjs` to assert:
- `src/components/home/PersonalNotePopover.tsx` exists and includes:
  - `print:hidden`
  - `aria-expanded` and `aria-controls`
  - `Escape` keydown listener and outside click (`pointerdown` or `mousedown`) listener with cleanup
  - upward full-width popover positioning (`bottom-full mb-2.5 left-0 w-full`)
  - inline Capricornus constellation `<svg` with `<polyline` and `<circle`
  - zero hardcoded personal copy (`Capricorn`, `INFJ`, `摩羯座`) inside `PersonalNotePopover.tsx` or `Profile.tsx` (all copy flows from TOML)
- `src/components/home/Profile.tsx` imports `PersonalNotePopover` and renders it conditionally when `personalNote` is truthy below the Research Interests block.

- [ ] **Step 2: Run the test file to verify new assertions fail**

Run: `node --test tests/personal-note.test.mjs`
Expected: FAIL on missing `PersonalNotePopover.tsx` and `Profile.tsx` integration assertions.

- [ ] **Step 3: Implement `src/components/home/PersonalNotePopover.tsx` and wire into `src/components/home/Profile.tsx`**

- Build `PersonalNotePopover` (`'use client'`):
  - Container `<div ref={containerRef} className="relative flex justify-center mb-6 print:hidden">`.
  - Trigger `<button type="button">` with `aria-expanded={isOpen}`, `aria-controls={popoverId}`, subtle neutral pill styling (`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs text-neutral-500 dark:text-slate-400 bg-neutral-100/80 dark:bg-neutral-800/80 border border-neutral-200/80 dark:border-neutral-700/60 hover:text-primary hover:border-accent/50 transition-colors cursor-pointer`), displaying `<span className="text-accent" aria-hidden="true">{personalNote.symbol}</span>` and `<span>{personalNote.trigger_label}</span>`.
  - `useEffect` active only while `isOpen` is `true`: registers `keydown` (`Escape` -> `setIsOpen(false)`) and `pointerdown` (outside `containerRef.current` -> `setIsOpen(false)`) with clean unmount removal.
  - Upward Framer Motion `AnimatePresence` popover (`id={popoverId}`, `role="region"`, `aria-label={personalNote.badge}`, `className="absolute bottom-full mb-2.5 left-0 w-full z-20"`):
    - Card surface: `rounded-xl border border-accent/35 dark:border-accent/40 bg-white dark:bg-slate-900 p-4 shadow-xl text-left space-y-2.5`.
    - Header row: symbol + `personalNote.badge` + close button (`X` from `lucide-react`, `aria-label={messages.projects.close}`).
    - Minimal geometric Capricornus constellation inline `<svg viewBox="0 0 140 52" className="w-full h-11 text-accent" aria-hidden="true">` with `<polyline>` and `<circle>` stars.
    - Quote paragraph: `text-xs leading-relaxed text-neutral-700 dark:text-slate-200`.
    - Optional tags list (`personalNote.tags.length > 0`): subtle pills (`first` tinted `bg-accent/10 text-accent`, rest bordered neutral).
    - Centered downward pointer caret aligned above the trigger pill.
- Update `src/components/home/Profile.tsx`:
  - Import `PersonalNotePopover` and `ProfilePersonalNote`.
  - Adjust Research Interests bottom margin to `personalNote ? 'mb-3.5' : 'mb-6'`.
  - Render `{personalNote && <PersonalNotePopover personalNote={personalNote} />}` right below Research Interests.

- [ ] **Step 4: Run full verification suite**

1. `pnpm run test:node` — Expected: all tests PASS (0 failures).
2. `pnpm run lint` — Expected: 0 ESLint errors/warnings.
3. `pnpm run build` — Expected: static export succeeds cleanly.
4. `pnpm run verify:export` — Expected: root export verification PASS.
5. With `NEXT_PUBLIC_BASE_PATH='/zihaonova-prism-academic-homepage'`: `pnpm run build` and `pnpm run verify:export` — Expected: GitHub Pages subpath export verification PASS (then clear `NEXT_PUBLIC_BASE_PATH`).

- [ ] **Step 5: Commit**

Stage and commit the clean implementation with a concise commit message.
