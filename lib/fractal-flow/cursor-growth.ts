import {
  neonGlowStroke,
  fitCanvas,
  createCanvasLoop,
  clamp01,
  easeInOutCubic,
} from '@/lib/fractal-flow/canvas-math'
import { paintSeljukStar, strokeSeljukStar } from '@/lib/fractal-flow/seljuk-star'

export type GrowthPalette = {
  bg: string
  neon: string
  gold: string
  grid: string
}

type Bloom = { x: number; y: number; age: number; mode: 'girih' | 'tree' }

export function mountCursorGrowth(opts: {
  canvas: HTMLCanvasElement
  palette: GrowthPalette
  reducedMotion: boolean
  pointerFine: boolean
  /** Faint tiled star field behind blooms (home-only when enabled). */
  ambientGrid?: boolean
}): { destroy: () => void } {
  const {
    canvas,
    palette,
    reducedMotion: reduced,
    pointerFine,
    ambientGrid = true,
  } = opts
  const ctx = canvas.getContext('2d')
  if (!ctx) return { destroy: () => {} }

  const blooms: Bloom[] = []
  let lastX = -999
  let lastY = -999
  let idle = 0
  let auto = 0
  const LIFE = reduced ? 1.6 : 3.4
  const spawnDist = reduced ? 120 : 56

  const spawn = (x: number, y: number, mode: 'girih' | 'tree' = 'girih'): void => {
    blooms.push({ x, y, age: 0, mode })
    if (blooms.length > 24) blooms.shift()
  }

  const grow = (age: number, k: number): number =>
    reduced ? 1 : easeInOutCubic(clamp01((age - k * 0.28) / 0.45))

  const drawTree = (b: Bloom, fade: number): void => {
    const rec = (
      x: number,
      y: number,
      a: number,
      len: number,
      d: number
    ): void => {
      const g = grow(b.age, d)
      if (g <= 0) return
      const x2 = x + Math.cos(a) * len * g
      const y2 = y + Math.sin(a) * len * g
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x2, y2)
      neonGlowStroke(ctx, palette.neon, Math.max(0.8, 2.2 - d * 0.4), fade)
      if (d === 4) return
      if (g < 1) return
      rec(x2, y2, a - 0.45, len * 0.72, d + 1)
      rec(x2, y2, a + 0.45, len * 0.72, d + 1)
    }
    rec(b.x, b.y + 18, -Math.PI / 2, 26, 0)
  }

  const drawGirihBloom = (b: Bloom, fade: number): void => {
    const g0 = grow(b.age, 0)
    const g1 = grow(b.age, 1)
    const g2 = grow(b.age, 2)
    const R0 = 22
    if (g0 > 0) {
      if (palette.bg !== 'transparent') {
        paintSeljukStar(
          ctx,
          b.x,
          b.y,
          R0 * g0,
          -Math.PI / 2,
          palette.neon,
          1.4,
          fade,
          palette
        )
      } else {
        strokeSeljukStar(ctx, b.x, b.y, R0 * g0, -Math.PI / 2, palette.neon, 1.4, fade)
      }
    }
    if (g1 > 0) {
      for (let k = 0; k < 8; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 4
        const sx = b.x + Math.cos(a) * (R0 + 10 * g1)
        const sy = b.y + Math.sin(a) * (R0 + 10 * g1)
        if (palette.bg !== 'transparent') {
          paintSeljukStar(ctx, sx, sy, 9 * g1, a, palette.gold, 1.1, fade, palette, palette.neon)
        } else {
          strokeSeljukStar(ctx, sx, sy, 9 * g1, a, palette.gold, 1.1, fade)
        }
        if (g2 > 0) {
          for (const s of [-1, 0, 1]) {
            const bb = a + (s * Math.PI) / 4
            const mx = sx + Math.cos(bb) * (9 + 6 * g2)
            const my = sy + Math.sin(bb) * (9 + 6 * g2)
            const mR = 3.8 * g2
            if (palette.bg !== 'transparent') {
              paintSeljukStar(ctx, mx, my, mR, bb, palette.neon, 0.9, fade * 0.85, palette)
            } else {
              strokeSeljukStar(ctx, mx, my, mR, bb, palette.neon, 0.9, fade * 0.85)
            }
          }
        }
      }
    }
  }

  const draw = (): void => {
    const { w, h } = fitCanvas(canvas, ctx, 'transparent')
    ctx.clearRect(0, 0, w, h)
    if (ambientGrid) {
      for (let x = 48; x < w; x += 72) {
        for (let y = 48; y < h; y += 72) {
          if (palette.bg !== 'transparent') {
            paintSeljukStar(ctx, x, y, 7, 0, palette.grid, 1, 0.35, palette)
          } else {
            strokeSeljukStar(ctx, x, y, 7, 0, palette.grid, 1, 0.35)
          }
        }
      }
    }
    for (const b of blooms) {
      const fade = 1 - clamp01((b.age - (LIFE - (reduced ? 0.4 : 1.1))) / (reduced ? 0.4 : 1.1))
      if (b.mode === 'tree') drawTree(b, fade)
      else drawGirihBloom(b, fade)
    }
  }

  const onMove = (e: PointerEvent): void => {
    if (!pointerFine) return
    idle = 0
    const r = canvas.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    if (Math.hypot(x - lastX, y - lastY) > spawnDist) {
      spawn(x, y, 'girih')
      lastX = x
      lastY = y
      run.kick()
    }
  }

  const onTap = (e: PointerEvent): void => {
    if (pointerFine) return
    const r = canvas.getBoundingClientRect()
    spawn(e.clientX - r.left, e.clientY - r.top, 'girih')
    run.kick()
  }

  window.addEventListener('pointermove', onMove, { passive: true })
  canvas.addEventListener('pointerup', onTap, { passive: true })

  const run = createCanvasLoop(canvas, (dt) => {
    idle += dt
    auto += dt
    if (idle > 2.8 && auto > 1.1 && blooms.length < 5 && pointerFine) {
      auto = 0
      const w = canvas.clientWidth || 600
      const h = canvas.clientHeight || 420
      const k = Math.floor(Math.random() * 1000)
      spawn(
        w * (0.15 + (((k * 37) % 70) / 100)),
        h * (0.25 + (((k * 53) % 55) / 100)),
        Math.random() > 0.35 ? 'girih' : 'tree'
      )
    }
    for (const b of blooms) b.age += dt
    while (blooms.length && blooms[0].age > LIFE) blooms.shift()
    draw()
  })

  return {
    destroy: () => {
      run.stop()
      window.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onTap)
    },
  }
}