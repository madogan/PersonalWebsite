# Neon Girih design system

Muhammed Ali Doğan personal site — **Siber Selçuklu** terminal HUD with **fractal flow** navigation. Reference motifs: `public/motifs/` (from handoff generator).

## Principles

- Terminal authenticity: panels, log lines, `./` command buttons.
- Girih geometry: eight-point stars, straight straps, Hankin girih lines — **never hooked-arm motifs**.
- Status bar: **only real** resume/site data.
- Light mode: pale stone + deep teal (same structure).
- **Fractal flow:** nested Seljuk structures echo at scroll, route, and pointer scales.

## Fractal flow (P1–P3)

| Phase | Behavior | Motifs |
|-------|----------|--------|
| **P1** Home scroll dive | Zoom/rotate 22.5° per level into M1-c fractal star; levels = hero → about → blog → experience → contact. Text on **opaque panels**, fade-in after settle; level nav **bottom** (mobile-safe). | M1-c, M3-a/b/c backgrounds |
| **P2** Blog transition | Star tile subdivides (3 levels) + View Transitions API to article; M14-b portal frame on posts / 404. | M3 grid tiles, M14-b |
| **P3** Cursor + menu | Pointer grows girih / L-system (M6) behind content; idle blooms; muqarnas tier menu (M5-a). Touch: light tap star only. | M5-a menu, M6 growth |

**Reduced motion:** static layout, crossfades, `.static.svg` motifs — no zoom/cursor growth.

**Performance:** canvas/SVG, pause offscreen (`IntersectionObserver` + `visibilitychange`), no layout thrash on zoom (transforms on canvas only; DOM text never scales).

**Motif map (owner picks):** M1 Selçuklu yıldızı · M3 Girih a/b/c · M5 Mukarnas · M6 Hayat ağacı · M14 Taç kapı — featured M14-b, M1-c, M3-a/b/c.

## Color tokens

| Token | Dark | Light | Usage |
|-------|------|-------|--------|
| `--color-background` | `#05090B` | `#E8E4DC` | Page |
| `--color-foreground` | `#D3E2DF` | `#1A2422` | Body text |
| `--color-display` | `#E9FFFB` | `#0F2F2C` | Display headings |
| `--color-neon` | `#2EF2D0` | `#0D7377` | Primary accent |
| `--color-gold` | `#F0B54A` | `#B8860B` | Labels |
| `--color-muted` | `#6F8A86` | `#5C726E` | Secondary |
| `--color-grid` | `#14302C` | `#C5D6D2` | Borders |
| `--color-panel` | `#0A1216` | `#F5F2EC` | Panels |

## Typography

Loaded via `next/font/google` with `latin-ext` (Turkish: ç ğ ı İ ö ş ü).

| Role | Tailwind | Face | Use |
|------|----------|------|-----|
| Display | `font-display` | **Space Grotesk** | Page/section headings, card titles |
| Body | `font-sans` (default on `body`) | **Inter** | Prose, paragraphs, lists, resume narrative |
| Terminal chrome | `font-mono` | **JetBrains Mono** | Section kicks, meta, dates, code blocks, HUD labels |

Minimum sizes: body ≥16px mobile / 17px desktop (`leading-[1.6]`); meta/labels ≥13px (`.text-meta`); card titles ~20–22px (`.text-card-title`); section titles (`.text-section-title`).

Long MDX body text must stay `font-sans` — never monospace.

## Do / Don't

**Do:** WCAG AA on fractal panels (`bg-panel/95` + scrim), `prefers-reduced-motion`, real URLs + SSR content, audit animations for hooked crosses.

**Don't:** fake metrics, glassmorphism, purple gradients, **hooked-cross / rotating L-arm / mirror-hook motifs** in any frame of any animation (sample mid-frames when adding motion), text drawn on zooming canvas, left-edge nav over star points on mobile.