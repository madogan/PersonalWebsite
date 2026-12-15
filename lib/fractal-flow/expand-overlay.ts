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

export function mountExpandOverlay(opts: {
  canvas: HTMLCanvasElement
  palette: GrowthPalette
  reducedMotion: boolean
}): { play: () => void; destroy: () => void } {
  const { canvas, palette } = opts
  const ctx = canvas.getContext('2d')
  if (!ctx) return { play: () => {}, destroy: () => {} }

  let t = 0
  let playing = false
  let dirty = true

  const draw = (): void => {
    const { w, h } = fitCanvas(canvas, ctx, 'transparent')
    ctx.clearRect(0, 0, w, h)
    if (!playing) return
    const e = easeInOutCubic(clamp01(t))
    const cx = w / 2
    const cy = h / 2
  const R = Math.min(w, h) * (0.2 + e * 0.55)
  const rot = (e * Math.PI) / 4
    starPath(ctx, cx, cy, R, STAR_INNER_RATIO, rot)
    neonGlowStroke(ctx, palette.neon, 2, 1 - e * 0.3)
    const sub = clamp01((e - 0.2) / 0.35)
    for (let k = 0; k < 8; k++) {
      const a = rot + (k * Math.PI) / 4
      starPath(ctx, cx + Math.cos(a) * R, cy + Math.sin(a) * R, R * 0.18 * sub, STAR_INNER_RATIO, a)
      neonGlowStroke(ctx, palette.gold, 1.2, sub)
    }
    if (sub > 0.5) {
      for (let k = 0; k < 8; k++) {
        const a = rot + (k * Math.PI) / 4
        const sx = cx + Math.cos(a) * R
        const sy = cy + Math.sin(a) * R
        for (let m = 0; m < 8; m++) {
          const b = rot + (m * Math.PI) / 4
          starPath(
            ctx,
            sx + Math.cos(b) * R * 0.18,
            sy + Math.sin(b) * R * 0.18,
            R * 0.05 * clamp01((e - 0.55) / 0.25),
            STAR_INNER_RATIO,
            b
          )
          neonGlowStroke(ctx, palette.neon, 0.8, clamp01((e - 0.55) / 0.25))
        }
      }
    }
  }

  const run = createCanvasLoop(canvas, (dt) => {
    if (playing) {
      t += dt / 0.85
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
    play: (): void => {
      t = 0
      playing = true
      canvas.dataset.active = 'true'
      run.kick()
      window.setTimeout(() => {
        canvas.dataset.active = 'false'
      }, 900)
    },
    destroy: (): void => {
      run.stop()
    },
  }
}