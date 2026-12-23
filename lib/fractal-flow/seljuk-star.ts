import { neonGlowStroke } from '@/lib/fractal-flow/canvas-math'

/** Inner octagon radius / square vertex radius (two-square Seljuk star). */
export const SELJUK_OCTAGON_RATIO = 0.7654

type Point = [number, number]

type Edge = { a: Point; b: Point; sq: 0 | 1; index: number }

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

function squareEdges(cx: number, cy: number, R: number, rot: number, sq: 0 | 1): Edge[] {
  const corners = regPts(cx, cy, R, 4, rot)
  const edges: Edge[] = []
  for (let i = 0; i < 4; i++) {
    edges.push({ a: corners[i], b: corners[(i + 1) % 4], sq, index: i })
  }
  return edges
}

/** Segment intersection; returns t on AB and u on CD in [0,1], or null. */
function segIntersect(
  a: Point,
  b: Point,
  c: Point,
  d: Point
): { t: number; u: number } | null {
  const r: Point = [b[0] - a[0], b[1] - a[1]]
  const s: Point = [d[0] - c[0], d[1] - c[1]]
  const den = r[0] * s[1] - r[1] * s[0]
  if (Math.abs(den) < 1e-9) return null
  const q: Point = [c[0] - a[0], c[1] - a[1]]
  const t = (q[0] * s[1] - q[1] * s[0]) / den
  const u = (q[0] * r[1] - q[1] * r[0]) / den
  const eps = 1e-5
  if (t <= eps || t >= 1 - eps || u <= eps || u >= 1 - eps) return null
  return { t, u }
}

function lerp(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}

type SubSeg = { p1: Point; p2: Point; layer: 0 | 1 }

function splitSquareWeave(
  cx: number,
  cy: number,
  R: number,
  rot: number,
  sq: 0 | 1,
  otherRot: number
): SubSeg[] {
  const edges = squareEdges(cx, cy, R, rot, sq)
  const other = squareEdges(cx, cy, R, otherRot, sq === 0 ? 1 : 0)
  const sub: SubSeg[] = []

  for (const edge of edges) {
    const ts = [0, 1]
    for (const oe of other) {
      const hit = segIntersect(edge.a, edge.b, oe.a, oe.b)
      if (hit) ts.push(hit.t)
    }
    ts.sort((x, y) => x - y)
    const uniq: number[] = []
    for (const t of ts) {
      if (!uniq.length || Math.abs(t - uniq[uniq.length - 1]) > 1e-4) uniq.push(t)
    }
    for (let i = 0; i < uniq.length - 1; i++) {
      const t0 = uniq[i]
      const t1 = uniq[i + 1]
      if (t1 - t0 < 1e-4) continue
      const layer = ((i + edge.index + sq) % 2) as 0 | 1
      sub.push({ p1: lerp(edge.a, edge.b, t0), p2: lerp(edge.a, edge.b, t1), layer })
    }
  }
  return sub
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

function strokeOctagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  rot: number,
  color: string,
  width: number,
  alpha: number
): void {
  const oct = regPts(cx, cy, R * SELJUK_OCTAGON_RATIO, 8, rot + Math.PI / 8)
  ctx.beginPath()
  ctx.moveTo(oct[0][0], oct[0][1])
  for (let i = 1; i < oct.length; i++) ctx.lineTo(oct[i][0], oct[i][1])
  ctx.closePath()
  neonGlowStroke(ctx, color, width, alpha)
}

/**
 * Selçuklu yıldızı: iki kare geçmeli (over/under) + merkez sekizgen.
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

  const rotA = rot + Math.PI / 4
  const rotB = rot
  const parts = [
    ...splitSquareWeave(cx, cy, R, rotA, 0, rotB),
    ...splitSquareWeave(cx, cy, R, rotB, 1, rotA),
  ]

  const drawLayer = (layer: 0 | 1): void => {
    for (const s of parts) {
      if (s.layer !== layer) continue
      strokeLine(ctx, s.p1[0], s.p1[1], s.p2[0], s.p2[1], color, width, alpha)
    }
  }

  drawLayer(0)
  drawLayer(1)

  if (R >= 6) {
    const octColor = opts?.octagonColor ?? color
    const octW = opts?.octagonWidth ?? Math.max(width * 0.85, 0.9)
    const octA = opts?.octagonAlpha ?? Math.min(1, alpha * (R >= 40 ? 0.92 : 0.72))
    strokeOctagon(ctx, cx, cy, R, rot, octColor, octW, octA)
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