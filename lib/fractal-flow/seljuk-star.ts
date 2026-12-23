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

function collectSquareCrossings(
  cx: number,
  cy: number,
  R: number,
  rotA: number,
  rotB: number
): Point[] {
  const edgesA = squareEdges(cx, cy, R, rotA, 0)
  const edgesB = squareEdges(cx, cy, R, rotB, 1)
  const out: Point[] = []
  for (const ea of edgesA) {
    for (const eb of edgesB) {
      const hit = segIntersect(ea.a, ea.b, eb.a, eb.b)
      if (!hit) continue
      out.push(lerp(ea.a, ea.b, hit.t))
    }
  }
  return out
}

function squareEdges(cx: number, cy: number, R: number, rot: number, sq: 0 | 1): Edge[] {
  const corners = regPts(cx, cy, R, 4, rot)
  const edges: Edge[] = []
  for (let i = 0; i < 4; i++) {
    edges.push({ a: corners[i], b: corners[(i + 1) % 4], sq, index: i })
  }
  return edges
}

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

function dist(cx: number, cy: number, p: Point): number {
  return Math.hypot(p[0] - cx, p[1] - cy)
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

function shortenAtInner(
  cx: number,
  cy: number,
  R: number,
  from: Point,
  to: Point,
  gap: number
): { a: Point; b: Point } {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1])
  if (len < gap * 2) return { a: from, b: to }
  let a = from
  let b = to
  if (dist(cx, cy, from) < R * 0.92) {
    a = lerp(from, to, gap / len)
  }
  if (dist(cx, cy, to) < R * 0.92) {
    b = lerp(to, from, gap / len)
  }
  return { a, b }
}

function octagonPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  rot: number
): void {
  const oct = regPts(cx, cy, R * SELJUK_OCTAGON_RATIO, 8, rot + Math.PI / 8)
  ctx.beginPath()
  ctx.moveTo(oct[0][0], oct[0][1])
  for (let i = 1; i < oct.length; i++) ctx.lineTo(oct[i][0], oct[i][1])
  ctx.closePath()
}

export function strokeSeljukOctagon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  rot: number,
  color: string,
  width: number,
  alpha: number
): void {
  if (R < 6 || alpha <= 0.003) return
  octagonPath(ctx, cx, cy, R, rot)
  neonGlowStroke(ctx, color, width, alpha)
}

export type SeljukPaintPalette = {
  bg: string
  neon: string
  gold: string
}

export function seljukAccentColor(
  strapColor: string,
  palette: SeljukPaintPalette
): string {
  return strapColor === palette.gold ? palette.neon : palette.gold
}

/** Inner octagon: thin stroke on the square intersection, no wide halo. */
export function strokeSeljukOctagonInner(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  rot: number,
  strapColor: string,
  lineWidth: number,
  alpha: number,
  opts?: { accentColor?: string; bgColor?: string; inset?: number }
): void {
  if (R < 3.5 || alpha <= 0.003) return
  const inset = opts?.inset ?? 0.985
  const Ri = R * SELJUK_OCTAGON_RATIO * inset
  const w = Math.max(0.65, Math.min(lineWidth, Ri * 0.14))
  const oct = regPts(cx, cy, Ri, 8, rot + Math.PI / 8)
  ctx.beginPath()
  ctx.moveTo(oct[0][0], oct[0][1])
  for (let i = 1; i < oct.length; i++) ctx.lineTo(oct[i][0], oct[i][1])
  ctx.closePath()

  const strokeColor = opts?.accentColor ?? strapColor
  ctx.save()
  ctx.strokeStyle = strokeColor
  ctx.globalAlpha = Math.min(1, alpha * 0.98)
  ctx.lineWidth = w
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.stroke()
  ctx.restore()
}

/** Weave + prominent octagon (when palette.bg is set). */
export function paintSeljukStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  rot: number,
  strapColor: string,
  width: number,
  alpha: number,
  palette: SeljukPaintPalette
): void {
  strokeSeljukStar(ctx, cx, cy, R, rot, strapColor, width, alpha, {
    bgColor: palette.bg,
    octagonColor: strapColor,
  })
}

/**
 * Selçuklu yıldızı: iki kare geçmeli (over/under with crossing gaps) — octagon drawn separately.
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
  opts?: {
    bgColor?: string
    drawOctagon?: boolean
    octagonColor?: string
    octagonWidth?: number
    octagonAlpha?: number
    accentColor?: string
  }
): void {
  if (alpha <= 0.003 || R < 1) return

  const rotA = rot + Math.PI / 4
  const rotB = rot
  const parts = [
    ...splitSquareWeave(cx, cy, R, rotA, 0, rotB),
    ...splitSquareWeave(cx, cy, R, rotB, 1, rotA),
  ]
  const gap = Math.min(
    Math.max(width * 3.6, R * 0.036),
    Math.max(2.2, R * 0.075)
  )
  const bg = opts?.bgColor
  const crossings = collectSquareCrossings(cx, cy, R, rotA, rotB)
  const notchR = Math.min(
    Math.max(gap * 1.45, width * 2.6, R * 0.034),
    Math.max(2.4, R * 0.058)
  )

  const drawLayer = (layer: 0 | 1): void => {
    for (const s of parts) {
      if (s.layer !== layer) continue
      const { a, b } =
        layer === 1
          ? shortenAtInner(cx, cy, R, s.p1, s.p2, gap)
          : { a: s.p1, b: s.p2 }
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.5) continue
      strokeLine(ctx, a[0], a[1], b[0], b[1], color, width, alpha)
    }
  }

  const punchUnderBandNotches = (): void => {
    if (!crossings.length) return
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = 'rgba(0,0,0,1)'
    for (const p of crossings) {
      ctx.beginPath()
      ctx.arc(p[0], p[1], notchR, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  const maskCrossingsWithBg = (): void => {
    if (!bg) return
    const coverW = Math.min(
      Math.max(width * 3.2, gap * 1.25),
      Math.max(2.5, R * 0.022)
    )
    for (const s of parts) {
      if (s.layer !== 1) continue
      const mid = lerp(s.p1, s.p2, 0.5)
      if (dist(cx, cy, mid) < R * SELJUK_OCTAGON_RATIO * 1.12) continue
      ctx.beginPath()
      ctx.moveTo(s.p1[0], s.p1[1])
      ctx.lineTo(s.p2[0], s.p2[1])
      ctx.strokeStyle = bg
      ctx.globalAlpha = 1
      ctx.lineWidth = coverW
      ctx.lineCap = 'round'
      ctx.stroke()
      ctx.globalAlpha = 1
    }
    for (const p of crossings) {
      ctx.beginPath()
      ctx.arc(p[0], p[1], notchR * 0.92, 0, Math.PI * 2)
      ctx.fillStyle = bg
      ctx.globalAlpha = 1
      ctx.fill()
    }
  }

  drawLayer(0)
  punchUnderBandNotches()
  maskCrossingsWithBg()
  drawLayer(1)

  const drawOct = opts?.drawOctagon !== false
  if (!drawOct) return

  const octAlpha =
    opts?.octagonAlpha ?? Math.min(1, alpha * (R >= 8 ? 1 : 0.9))

  if (bg) {
    strokeSeljukOctagonInner(
      ctx,
      cx,
      cy,
      R,
      rot,
      opts?.octagonColor ?? color,
      opts?.octagonWidth ?? width,
      octAlpha,
      {
        accentColor: opts?.accentColor ?? opts?.octagonColor ?? color,
      }
    )
    return
  }

  strokeSeljukOctagon(
    ctx,
    cx,
    cy,
    R,
    rot,
    opts?.octagonColor ?? color,
    opts?.octagonWidth ?? Math.max(width * 1.05, 1.1),
    octAlpha
  )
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