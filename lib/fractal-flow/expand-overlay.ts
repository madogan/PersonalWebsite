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

export function mountExpandOverlay(opts: {
  canvas: HTMLCanvasElement
  palette: GrowthPalette
  reducedMotion: boolean
}): { play: (origin?: ExpandOrigin) => void; destroy: () => void } {
  const { canvas, palette } = opts
  const ctx = canvas.getContext('2d')
  if (!ctx) return { play: () => {}, destroy: () => {} }

  let t = 0
  let playing = false
  let dirty = true
  let origin: ExpandOrigin = { cx: 0, cy: 0, baseR: 80 }

  const draw = (): void => {
    const { w, h } = fitCanvas(canvas, ctx, 'transparent')
    ctx.clearRect(0, 0, w, h)
    if (!playing) return
    const e = easeInOutCubic(clamp01(t))
    const cx = origin.cx + (w / 2 - origin.cx) * e
    const cy = origin.cy + (h / 2 - origin.cy) * e
    const targetR = Math.min(w, h) * 0.52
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

  return {
    play: (nextOrigin?: ExpandOrigin): void => {
      if (nextOrigin) origin = nextOrigin
      t = 0
      playing = true
      canvas.dataset.active = 'true'
      run.kick()
      window.setTimeout(() => {
        canvas.dataset.active = 'false'
      }, 650)
    },
    destroy: (): void => {
      run.stop()
    },
  }
}

export function originFromExpandDetail(detail: BlogStarExpandDetail): ExpandOrigin {
  const baseR = Math.max(32, Math.min(detail.width, detail.height) * 0.42)
  return { cx: detail.x, cy: detail.y, baseR }
}