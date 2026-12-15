# Neon Girih design system

Muhammed Ali Doğan personal site — **Siber Selçuklu** terminal HUD: black canvas, neon turquoise girih geometry, monospace + Tektur display type. Reference: `uploads/.../neon-girih/index.html`.

## Principles

- Terminal authenticity: panels, log lines, `//` comments, `./` command buttons.
- Girih backgrounds use **eight-point stars and straight straps** only—never hooked-arm motifs.
- Status bar shows **only real** site/resume data (no vanity metrics).
- Light mode: pale stone + deep teal (same structure).

## Color tokens

| Token | Dark | Light | Usage |
|-------|------|-------|--------|
| `--color-background` | `#05090B` | `#E8E4DC` | Page |
| `--color-foreground` | `#D3E2DF` | `#1A2422` | Body text |
| `--color-display` | `#E9FFFB` | `#0F2F2C` | Tektur headings |
| `--color-neon` | `#2EF2D0` | `#0D7377` | Primary accent, links, grid |
| `--color-gold` | `#F0B54A` | `#B8860B` | Section labels, EN tags |
| `--color-muted` | `#6F8A86` | `#5C726E` | Secondary text |
| `--color-grid` | `#14302C` | `#C5D6D2` | Borders, grid lines |
| `--color-panel` | `#0A1216` | `#F5F2EC` | Panel fill |

## Typography

JetBrains Mono (`font-mono`), Tektur (`font-display`) via `next/font/google`, `latin-ext`.

## Motifs

1. Girih grid — 8-point star pattern on hero.
2. Neon rosette — hero SVG, interlaced octagram, glow pulse (respect reduced motion).
3. Log-line blog rows.

**Banned:** hooked-arm / square-Kufi hooks, meander, swastika-like symmetry.

## Do / Don't

**Don't:** fake metrics, glassmorphism, purple gradients, **hooked-cross / rotating L-arm motifs** anywhere (audit all SVG).