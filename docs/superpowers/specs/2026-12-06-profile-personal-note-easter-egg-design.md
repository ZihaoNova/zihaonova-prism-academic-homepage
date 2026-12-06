# Profile "Off the Record" Personal Note Easter Egg Design (Option A)

**Date:** 2026-12-06  
**Size:** Small change  
**Scope:** Add a subtle, opt-in Capricorn × INFJ interactive popover (`♑ 科研之外` / `♑ Off the Record`) below Research Interests in the homepage `Profile` sidebar, configured via `content/about.toml` and `content_zh/about.toml`.

---

## 1. Intent & Why

- Reflect the author's **Capricorn (摩羯座) × INFJ** personality on the PRISM academic homepage without diluting its restrained, professional first impression for international/domestic peers.
- Embody an **"aloof outside, warm inside" (外冷内热)** feel: the page looks 100% scholarly at a glance, while attentive visitors—especially prospective graduate students or peers—can click a quiet trigger to see a concise, human personal note.

## 2. Goals, Non-goals & Anti-goals

- **Goals:**
  - Seamless visual continuity with PRISM's Deep Navy (`primary`) & Warm Gold (`accent`) palette, both light and dark modes, and existing `Profile.tsx` popover animation style.
  - Fully bilingual and TOML-driven (`content/about.toml` + `content_zh/about.toml`), so copy can be tuned or removed without touching React code.
  - Clean desktop & mobile ergonomics (click-to-toggle, click-outside and `Escape` to close, opens upward so it never clips below the sticky sidebar).
- **Non-goals:**
  - Do not modify `bio.md`, the avatar layout, navigation, or `Footer.tsx`.
  - Do not add heavy animations, third-party libraries, or persistent analytics/localStorage state.
- **Anti-goals:**
  - Must never look like a flashy horoscope/MBTI banner that clashes with an academic homepage.
  - Must not appear in printed output (`print:hidden`).

## 3. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
| :--- | :--- | :--- | :--- |
| **A (Selected)** | Subtle `♑ 科研之外` / `♑ Off the Record` pill below Research Interests opening an upward popover card with Capricornus constellation SVG, badge, quote, and 3 tags | Matches existing `Profile.tsx` popover UX; discoverable on both desktop and mobile; adds one compact low-contrast pill at the bottom of the sidebar | **Selected** |
| **B** | 3D flip on the profile avatar image to reveal the personal card on the back | Zero extra sidebar space and strong contrast, but less discoverable on mobile/touch devices | Deferred |
| **C** | Micro `♑` trigger next to `Built with PRISM` in `Footer.tsx` | Strictest separation from academic profile, but easiest to miss | Deferred |

## 4. Proposed Design Details (Calls Made for Review)

1. **Data Schema (`src/types/page.ts`, `content/about.toml`, `content_zh/about.toml`):**
   - Add optional `ProfilePersonalNote`:
     - `symbol?: string` (default `"♑"`)
     - `trigger_label: string` (`"Off the Record"` / `"科研之外"`)
     - `badge: string` (`"Capricorn · INFJ"` / `"摩羯座 · INFJ"`)
     - `quote: string`
     - `tags?: string[]`
   - Loaded in `src/app/page.tsx` from `aboutConfig?.profile?.personal_note` and passed through `HomePageClient.tsx` to `Profile.tsx`. When omitted, nothing renders.

2. **UI & Interaction (`src/components/home/Profile.tsx`):**
   - Render a subtle centered trigger pill below Research Interests (`print:hidden`), styled in low-contrast neutral tones with a warm gold `♑` accent.
   - Clicking toggles an upward-opening (`bottom-full mb-2.5`) Framer Motion popover card (`bg-white dark:bg-slate-900 border border-accent/35 shadow-xl rounded-xl p-4`) containing:
     - Header: `♑` + `badge` + close button (`aria-label`)
     - Minimal geometric Capricornus constellation inline SVG (`text-accent`, thin strokes + star dots)
     - `quote` paragraph
     - Subtle keyword pills (`tags`)
   - Close on trigger re-click, close button, outside pointer click, or `Escape` key.

3. **Default Bilingual Copy (editable anytime in TOML):**
   - **ZH (`content_zh/about.toml`):**
     - `trigger_label = "科研之外"`
     - `badge = "摩羯座 · INFJ"`
     - `quote = "偏爱慢变量与长周期——森林年轮如此，科研与相处亦然。慢热，但始终欢迎认真、深入的交流。"`
     - `tags = ["长期主义", "深度讨论", "林间与遥感"]`
   - **EN (`content/about.toml`):**
     - `trigger_label = "Off the Record"`
     - `badge = "Capricorn · INFJ"`
     - `quote = "Drawn to slow variables and long horizons—in forest dynamics as in life. Quiet at first, always open to thoughtful conversations."`
     - `tags = ["Long-horizon", "Deep talks", "Forests & RS"]`

## 5. Verification

- Add policy/content tests in `tests/home-ia-policy.test.mjs` verifying `personal_note` TOML loading, bilingual fields, and `Profile.tsx` accessibility/print-hidden wiring.
- Run `pnpm run test:node`, `pnpm run lint`, `pnpm run build`, and `pnpm run verify:export`.
