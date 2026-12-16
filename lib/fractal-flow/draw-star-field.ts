import { ROT_PER_LEVEL, STAR_INNER_RATIO } from '@/lib/fractal-flow/constants'
import { starPath, neonGlowStroke, fitCanvas } from '@/lib/fractal-flow/canvas-math'
import type { ScrollZoomPalette } from '@/lib/fractal-flow/scroll-zoom-engine'

export function drawStarField(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  z: number,
  palette: ScrollZoomPalette
): { w: number; h: number } {
  const { w, h } = fitCanvas(canvas, ctx, palette.bg)
  const narrow = w < 520
  const sr = Math.min(w, h) * (narrow ? (w < 400 ? 0.58 : 0.54) : 0.44)
  const cx = w / 2 + (narrow ? 0 : 32)
  const cy = h * (narrow ? 0.28 : 0.48)
  const diag = Math.hypot(w, h)
  const fl = Math.floor(z)

  for (let i = Math.max(0, fl - 1); i <= fl + 8; i++) {
    const rs = sr * Math.pow(STAR_INNER_RATIO, i - z)
    if (rs < 2) break
    if (rs > diag * 1.6) continue
    const rot = -Math.PI / 2 + i * ROT_PER_LEVEL - z * ROT_PER_LEVEL
    const a = Math.min(1, rs / 20)

    starPath(ctx, cx, cy, rs, STAR_INNER_RATIO, rot)
    neonGlowStroke(ctx, i % 2 === 0 ? palette.neon : palette.gold, 1.5, a)
    ctx.beginPath()
    ctx.arc(cx, cy, rs, 0, 2 * Math.PI)
    neonGlowStroke(ctx, palette.neon, 0.6, a * 0.22)

    if (rs > 48) {
      for (let k = 0; k < 8; k++) {
        const an = rot + (k * Math.PI) / 4
        starPath(
          ctx,
          cx + Math.cos(an) * rs,
          cy + Math.sin(an) * rs,
          rs * 0.08,
          STAR_INNER_RATIO,
          an
        )
        neonGlowStroke(ctx, palette.gold, 1, a * 0.65)
      }
    }
  }

  return { w, h }
}