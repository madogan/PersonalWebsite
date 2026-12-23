import { neonGlowStroke } from '@/lib/fractal-flow/canvas-math'

/** Inner octagon radius / square vertex radius (two-square Seljuk star). */
export const SELJUK_OCTAGON_RATIO = 0.7654

type Point = [number, number]

function regPts(cx: number, cy: number, R: number, n: number, rot: number): Point[] {
  const out: Point[] = []
  for (let k = 0; k < n; k++) {
    const a = rot + (k * 2 * Math.PI) / n
    out.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R])
  }
  return out
}

function segmentPath(x1: number, y1: number, x2: number, y2: number): string {
  return `M${x1} ${y1}L${x2} ${y2}`
}

function squareMidEdgePaths(cx: number, cy: number, R: number, squareRot: number): string[] {
  const corners = regPts(cx, cy, R, 4, squareRot)
  const paths: string[] = []
  for (let i = 0; i < 4; i++) {
    const a = corners[i]
    const b = corners[(i + 1) % 4]
    const mx = (a[0] + b[0]) / 2
    const my = (a[1] + b[1]) / 2
    paths.push(segmentPath(mx, my, a[0], a[1]))
    paths.push(segmentPath(mx, my, b[0], b[1]))
  }
  return paths
}

export function seljukStarInterlacePathD(
  cx: number,
  cy: number,
  R: number,
  rot: number
): string {
  const segs = [
    ...squareMidEdgePaths(cx, cy, R, rot + Math.PI / 4),
    ...squareMidEdgePaths(cx, cy, R, rot),
  ]
  return segs.join('')
}

export function seljukStarOctagonPathD(
  cx: number,
  cy: number,
  R: number,
  rot: number
): string {
  const oct = regPts(cx, cy, R * SELJUK_OCTAGON_RATIO, 8, rot + Math.PI / 8)
  return (
    `M${oct[0][0]} ${oct[0][1]}` +
    oct
      .slice(1)
      .map((p) => `L${p[0]} ${p[1]}`)
      .join('') +
    'Z'
  )
}

function strokeLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width: number,
  alpha: number
): void {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  neonGlowStroke(ctx, color, width, alpha)
}

/**
 * Selçuklu yıldızı: iki kare (45°) geçmeli kenarlar + merkez sekizgen.
 */
export function strokeSeljukStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  rot: number,
  color: string,
  width: number,
  alpha: number,
  opts?: { octagonColor?: string; octagonWidth?: number; octagonAlpha?: number }
): void {
  if (alpha <= 0.003 || R < 1) return

  for (const dRot of [Math.PI / 4, 0]) {
    const corners = regPts(cx, cy, R, 4, rot + dRot)
    for (let i = 0; i < 4; i++) {
      const a = corners[i]
      const b = corners[(i + 1) % 4]
      const mx = (a[0] + b[0]) / 2
      const my = (a[1] + b[1]) / 2
      strokeLine(ctx, mx, my, a[0], a[1], color, width, alpha)
      strokeLine(ctx, mx, my, b[0], b[1], color, width, alpha)
    }
  }

  if (R >= 12) {
    const oct = regPts(cx, cy, R * SELJUK_OCTAGON_RATIO, 8, rot + Math.PI / 8)
    ctx.beginPath()
    ctx.moveTo(oct[0][0], oct[0][1])
    for (let i = 1; i < oct.length; i++) ctx.lineTo(oct[i][0], oct[i][1])
    ctx.closePath()
    neonGlowStroke(
      ctx,
      opts?.octagonColor ?? color,
      opts?.octagonWidth ?? width * 0.75,
      opts?.octagonAlpha ?? alpha * 0.55
    )
  }
}

/** Outer vertices of the two-square star (for radial satellite placement). */
export function seljukOuterVertex(
  cx: number,
  cy: number,
  R: number,
  rot: number,
  k: number
): { x: number; y: number } {
  const a = rot + (k * Math.PI) / 4
  return { x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R }
}