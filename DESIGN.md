# Kervansaray design system

Muhammed Ali Doğan personal site — editorial sandstone / Anatolian Seljuk caravanserai (Sultanhanı portal) aesthetic. Reference mockup: `uploads/.../kervansaray/index.html`.

## Principles

- Light limestone editorial magazine layout; dark mode as **night stone** with turquoise accents.
- Motifs are **accents** (top border, portal hero, star bullets, section dividers)—not on every surface.
- Real resume and blog content only; Senior SRE positioning.

## Color tokens

| Token | Light | Dark | Usage |
|-------|-------|------|--------|
| `--color-background` | `#F4ECDD` (244 236 221) | `#1A1612` (26 22 18) | Page canvas |
| `--color-foreground` | `#2B211A` (43 33 26) | `#E8DFD0` (232 223 208) | Body text |
| `--color-muted` | `#6E5E4E` (110 94 78) | `#A89888` (168 152 136) | Secondary text |
| `--color-border` | `#D8C6A6` (216 198 166) | `#3D3429` (61 52 41) | Rules, cards |
| `--color-sand` | `#E7D9BF` (231 217 191) | `#2A241C` (42 36 28) | Arch badges, panels |
| `--color-terracotta` | `#B4532A` (180 83 42) | `#D4764F` (212 118 79) | Links, emphasis, logo dot |
| `--color-turquoise` | `#1C7F86` (28 127 134) | `#4DB8BE` (77 184 190) | Labels, bullets, kicks |
| `--color-turquoise-deep` | `#2A9AA0` (42 154 160) | `#3A9AA0` | Tile pattern fills |
| `--color-article-bg` | `#FBF6EC` (251 246 236) | `#221C16` (34 28 22) | Article reading panel |
| `--color-footer-bg` | `#2B211A` | `#14110E` | Footer |
| `--color-footer-text` | `#D9CDB8` | `#C4B8A4` | Footer copy |

WCAG AA: body text uses foreground on background; terracotta links use underline; focus rings use turquoise on both themes.

## Typography

Self-hosted via `next/font/google` (full Latin + Turkish):

| Role | Family | Weights | Tailwind |
|------|--------|---------|----------|
| Display / headings | **Fraunces** | 400, 500, 600 + italic 400 | `font-serif` |
| UI / body | **Source Sans 3** | 400, 600 | `font-sans` |
| Code | **ui-monospace**, SFMono-Regular, Menlo, Consolas | — | `font-mono` |

### Type scale

| Name | Size | Line height | Use |
|------|------|-------------|-----|
| `kick` | 13px | 1.4 | Section labels, uppercase, tracking 0.2em |
| `body` | 17px (1.0625rem) | 1.65 | Default paragraph |
| `body-lg` | 19–20px | 1.6 | About lead |
| `h1` | clamp(2.875rem, 6vw, 5.25rem) | 1.02 | Hero |
| `h2` | 2.5rem / 34px mobile | 1.1 | Section titles |
| `h3` | 1.4375rem (23px) | 1.22 | Post titles in lists |
| `article-title` | 2.375rem | 1.12 | Post H1 |

Headings: Fraunces medium (500). Body: Source Sans 3.

## Spacing & layout

- **Max width:** `1140px` (`max-w-kervan`).
- **Horizontal padding:** `32px` desktop, `20px` mobile.
- **Section vertical:** `80px` desktop, `56px` mobile (`py-kervan-sec`).
- **Hero gap:** 70px desktop, 36px mobile.

## Radius

- Buttons / inputs: `6px` (`rounded-kervan-sm`).
- Article panel: `0` (bordered rectangle, editorial).
- Arch date badge: custom clip-path, no border-radius.

## Motifs

1. **Top border** — repeating **eight-pointed stars** only (`components/kervansaray/top-border.tsx`); terracotta stroke at 85% opacity.
2. **Hero rosette** — inline Seljuk **girih eight-point star** (`components/kervansaray/seljuk-hero-rosette.tsx`): two overlapping squares at 45°, interlaced straight straps + central octagram; sandstone / terracotta / turquoise. **No portal frame, no meander.**
3. **Eight-pointed star** — list bullets (small rotated square), turquoise.
4. **Section rules** — `1px solid` border token; dashed only inside article lists.

Do **not** apply star rosette tile patterns to cards, buttons, or nav backgrounds.

## Components

| Component | Notes |
|-----------|--------|
| **Site header** | Logo “Name.” terracotta dot; desktop nav; mobile “Menü”; border-bottom |
| **Nav link** | Muted default; active = foreground + 2px terracotta bottom border |
| **Theme toggle** | Fixed top-right; border sand; focus ring turquoise |
| **Hero** | Kick (EN title from resume), H1 TR/EN from copy map, Seljuk rosette right / top on mobile |
| **Text link** | Terracotta bottom border 1.5px, semibold |
| **About block** | 2-col: kick + H2 | summary + experience facts row |
| **Post list item** | Arch date badge + tag kick + serif title + excerpt; 2-col grid on desktop |
| **Article layout** | Sidebar metadata + `article-bg` panel; drop cap first paragraph |
| **Prose** | `@tailwindcss/typography` + `prose-kervansaray` utilities |
| **Code** | Bordered pre, sand tint background, monospace |
| **Tables** | Full width, border-collapse, border token |
| **Tags** | Uppercase turquoise kick style |
| **Pagination** | Text links, terracotta active |
| **Footer** | Dark stone bg, sand text, email + GitHub + LinkedIn |

## Motion

- Transitions: `150–300ms` ease on color, border, opacity only.
- No parallax, glitch, or scale-on-hover on cards.
- `@media (prefers-reduced-motion: reduce)` disables transitions (global).

## Accessibility

- Focus: `outline-none` + `ring-2 ring-turquoise ring-offset-2 ring-offset-background`.
- Skip link optional; nav and theme toggle keyboard reachable.
- `lang` on `<html>` from middleware + `HtmlLangSync`.
- Images: `next/image` with alt from content.

## Do / Don't

**Do**

- Generous whitespace and 2-column magazine grids on large screens.
- Terracotta for links and italic emphasis in headlines.
- Turquoise for metadata and section kicks.
- Use the hero Seljuk rosette once on the home hero.

**Don't**

- Purple/indigo gradients, neon glow, or glassmorphism.
- Three identical feature cards in a row.
- Emoji in UI chrome or section headers.
- Inter + default shadcn purple theme.
- Paper noise texture on entire page.
- Solitreo or notebook / bottom tab navigation.
- **Hooked-cross / hate-symbol risk:** No swastika-like shapes, rotating L- or Z-shaped arms, Greek-key/meander/F-chain borders, or any repeating motif that reads as a hooked cross. Review every divider, background pattern, icon, and SVG before ship. Use **eight-pointed stars** (two squares at 45°), straight girih straps, and plain rules only.