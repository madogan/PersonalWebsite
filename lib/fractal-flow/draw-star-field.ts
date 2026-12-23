import { ROT_PER_LEVEL, STAR_INNER_RATIO } from '@/lib/fractal-flow/constants'
import { neonGlowStroke, fitCanvas } from '@/lib/fractal-flow/canvas-math'
import {
  strokeSeljukStar,
  strokeSeljukOctagonProminent,
  seljukOuterVertex,
} from '@/lib/fractal-flow/seljuk-star'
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
    const color = i % 2 === 0 ? palette.neon : palette.gold

    ctx.beginPath()
    ctx.arc(cx, cy, rs, 0, 2 * Math.PI)
    neonGlowStroke(ctx, palette.neon, 0.6, a * 0.22)

    const strapW = Math.max(1.5, Math.min(2.4, rs * 0.012))
    strokeSeljukStar(ctx, cx, cy, rs, rot, color, strapW, a, {
      bgColor: palette.bg,
      drawOctagon: false,
    })

    if (rs > 48) {
      for (let k = 0; k < 8; k++) {
        const { x, y } = seljukOuterVertex(cx, cy, rs, rot, k)
        strokeSeljukStar(ctx, x, y, rs * 0.08, rot + (k * Math.PI) / 4, palette.gold, 1, a * 0.65, {
          bgColor: palette.bg,
        })
      }
    }

    if (rs >= 28) {
      const accent = i % 2 === 0 ? palette.gold : palette.neon
      strokeSeljukOctagonProminent(
        ctx,
        cx,
        cy,
        rs,
        rot,
        color,
        accent,
        palette.bg,
        Math.min(1, a * (rs >= 36 ? 1 : 0.9))
      )
    }
  }

  return { w, h }
}