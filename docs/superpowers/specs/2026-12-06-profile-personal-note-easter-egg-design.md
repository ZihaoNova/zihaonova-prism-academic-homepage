# Profile "Off the Record" Personal Note Easter Egg Design (Option A — Refined)

**Date:** 2026-12-06  
**Size:** Small change  
**Scope:** Add a subtle, opt-in Capricorn × INFJ interactive reveal (`♑ 科研之外` / `♑ Off the Record`) in the homepage `Profile` sidebar, sharing the exact card slot of `Research Interests` via a single-cell CSS Grid crossfade and configured via `content/about.toml` and `content_zh/about.toml`.

---

## 1. Intent & Why

- Reflect the author's **Capricorn (摩羯座) × INFJ** personality on the PRISM academic homepage without diluting its restrained, professional first impression for international/domestic peers.
- Embody an **"aloof outside, warm inside" (外冷内热)** feel: the page looks 100% scholarly at a glance, while attentive visitors—especially prospective graduate students or peers—can click a quiet trigger to swap the `Research Interests` card in-place with an editorial astronomical note card.

## 2. Goals, Non-goals & Anti-goals

- **Goals:**
  - **Deterministic spacing across locales:** Share a single CSS Grid cell (`grid-cols-1` / `col-start-1 row-start-1`) with `Research Interests` so the top gap below `Scholar Metrics` stays fixed at `mb-3.5` (`14px`) in both English and Chinese, and `Research Interests` fades out completely (`opacity-0`) with zero corner bleed underneath.
  - **Refined observatory aesthetic:** Match PRISM's `rounded-lg` slate/ivory card geometry, soft warm-gold (`accent`) inner highlight, monochrome `SymbolMark` SVG, and astronomical Capricornus chart (ecliptic dashed arc, field stars, and 4-point anchor star glints).
  - **Meaningful, non-redundant copy:** Omit repetitive/academic tag pills; pair a concise personal quote with a single hairline-separated persona footnote explaining the Capricorn × INFJ duality.
  - Clean desktop, mobile, and print ergonomics (click-to-toggle, click-outside and `Escape` to close; in `@media print`, `Research Interests` remains visible and the easter egg hides).
- **Non-goals:**
  - Do not modify `bio.md`, the avatar layout, navigation, or `Footer.tsx`.
- **Anti-goals:**
  - Must never render OS purple emoji tiles (`U+2651` color emoji), noisy pill clouds, or misaligned double card borders.

## 3. Data & UI Specification

1. **Data Schema (`src/types/page.ts`, `src/lib/personalNote.mjs`):**
   - `ProfilePersonalNote`:
     - `symbol: string` (defaults to `"♑"`)
     - `trigger_label: string` (`"Off the Record"` / `"科研之外"`)
     - `badge: string` (`"Capricorn · INFJ"` / `"摩羯座 · INFJ"`)
     - `quote: string`
     - `footnote?: string`

2. **Default Bilingual Copy:**
   - **ZH (`content_zh/about.toml`):**
     - `trigger_label = "科研之外"`
     - `badge = "摩羯座 · INFJ"`
     - `quote = "偏爱慢变量与长周期——森林年轮如此，治学与相处亦然。慢热，但始终欢迎真诚、深入的交流。"`
     - `footnote = "摩羯的秩序与笃定 · INFJ 的内敛与共情"`
   - **EN (`content/about.toml`):**
     - `trigger_label = "Off the Record"`
     - `badge = "Capricorn · INFJ"`
     - `quote = "Drawn to slow variables and long horizons—in forest rings as in life. Quiet at first, always open to sincere conversation."`
     - `footnote = "Capricornian discipline · INFJ quiet empathy"`
