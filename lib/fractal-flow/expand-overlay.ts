import type { BlogStarExpandDetail } from '@/components/blog/star-transition-link'
import { STAR_INNER_RATIO } from '@/lib/fractal-flow/constants'
import {
  starPath,
  neonGlowStroke,
  fitCanvas,
  createCanvasLoop,
  clamp01,
  easeInOutCubic,
} from '@/lib/fractal-flow/canvas-math'
import type { GrowthPalette } from '@/lib/fractal-flow/cursor-growth'

export type ExpandOrigin = {
  cx: number
  cy: number
  baseR: number
}

type PlayMode = 'forward' | 'reverse'

export function mountExpandOverlay(opts: {
  canvas: HTMLCanvasElement
  palette: GrowthPalette
  reducedMotion: boolean
}): {
  playForward: (origin?: ExpandOrigin) => void
  playReverse: (origin?: ExpandOrigin) => void
  destroy: () => void
} {
  const { canvas, palette } = opts
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return {
      playForward: () => {},
      playReverse: () => {},
      destroy: () => {},
    }
  }

  let t = 0
  let playing = false
  let dirty = true
  let mode: PlayMode = 'forward'
  let origin: ExpandOrigin = { cx: 0, cy: 0, baseR: 80 }

  const coverRadius = (w: number, h: number, cx: number, cy: number): number =>
    Math.max(
      Math.hypot(cx, cy),
      Math.hypot(w - cx, cy),
      Math.hypot(cx, h - cy),
      Math.hypot(w - cx, h - cy)
    ) * 1.04

  const draw = (): void => {
    const { w, h } = fitCanvas(canvas, ctx, 'transparent')
    ctx.clearRect(0, 0, w, h)
    if (!playing) return

    const raw = clamp01(t)
    const e =
      mode === 'forward' ? easeInOutCubic(raw) : easeInOutCubic(1 - raw)

    const cx = origin.cx
    const cy = origin.cy
    const targetR = coverRadius(w, h, cx, cy)
    const R = origin.baseR + (targetR - origin.baseR) * e
    const rot = (e * Math.PI) / 4

    starPath(ctx, cx, cy, R, STAR_INNER_RATIO, rot)
    neonGlowStroke(ctx, palette.neon, 2 + e, 1 - e * 0.25)

    const sub = clamp01((e - 0.15) / 0.32)
    for (let k = 0; k < 8; k++) {
      const a = rot + (k * Math.PI) / 4
      const px = cx + Math.cos(a) * R * 0.92
      const py = cy + Math.sin(a) * R * 0.92
      starPath(ctx, px, py, R * 0.2 * sub, STAR_INNER_RATIO, a)
      neonGlowStroke(ctx, palette.gold, 1.2, sub)
    }
    if (sub > 0.45) {
      for (let k = 0; k < 8; k++) {
        const a = rot + (k * Math.PI) / 4
        const px = cx + Math.cos(a) * R * 0.92
        const py = cy + Math.sin(a) * R * 0.92
        for (let m = 0; m < 8; m++) {
          const b = rot + (m * Math.PI) / 4
          const leaf = clamp01((e - 0.5) / 0.28)
          starPath(
            ctx,
            px + Math.cos(b) * R * 0.18 * sub,
            py + Math.sin(b) * R * 0.18 * sub,
            R * 0.06 * leaf,
            STAR_INNER_RATIO,
            b
          )
          neonGlowStroke(ctx, palette.neon, 0.85, leaf)
        }
      }
    }
  }

  const run = createCanvasLoop(canvas, (dt) => {
    if (playing) {
      t += dt / 0.58
      if (t >= 1) {
        t = 1
        playing = false
      }
      dirty = true
    }
    if (dirty) {
      dirty = false
      draw()
    }
  })

  const play = (nextOrigin: ExpandOrigin | undefined, nextMode: PlayMode): void => {
    if (nextOrigin) origin = nextOrigin
    mode = nextMode
    t = 0
    playing = true
    canvas.dataset.active = 'true'
    run.kick()
    window.setTimeout(() => {
      canvas.dataset.active = 'false'
    }, 650)
  }

  return {
    playForward: (nextOrigin?: ExpandOrigin): void => play(nextOrigin, 'forward'),
    playReverse: (nextOrigin?: ExpandOrigin): void => play(nextOrigin, 'reverse'),
    destroy: (): void => {
      run.stop()
    },
  }
}

export function originFromExpandDetail(detail: BlogStarExpandDetail): ExpandOrigin {
  const baseR = Math.max(32, Math.min(detail.width, detail.height) * 0.42)
  return { cx: detail.x, cy: detail.y, baseR }
}

export const BLOG_VT_ORIGIN_KEY = 'blog-vt-origin'
export const BLOG_VT_SLUG_KEY = 'blog-vt-last-slug'

export function storeBlogVtOrigin(slug: string, detail: BlogStarExpandDetail): void {
  try {
    sessionStorage.setItem(BLOG_VT_SLUG_KEY, slug)
    sessionStorage.setItem(`${BLOG_VT_ORIGIN_KEY}:${slug}`, JSON.stringify(detail))
  } catch {
    /* ignore */
  }
}

export function readBlogVtOrigin(slug: string): BlogStarExpandDetail | null {
  try {
    const raw = sessionStorage.getItem(`${BLOG_VT_ORIGIN_KEY}:${slug}`)
    return raw ? (JSON.parse(raw) as BlogStarExpandDetail) : null
  } catch {
    return null
  }
}

export function originFromSlugElement(slug: string): ExpandOrigin | null {
  if (typeof document === 'undefined') return null
  const tile = document.querySelector(`.blog-star-tile[data-blog-slug="${slug}"]`)
  if (!tile) return null
  const rect = tile.getBoundingClientRect()
  return originFromExpandDetail({
    slug,
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
    width: rect.width,
    height: rect.height,
  })
}