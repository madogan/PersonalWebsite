import {
  STAR_INNER_RATIO,
  ROT_PER_LEVEL,
  FRACTAL_HOME_LEVEL_COUNT,
} from '@/lib/fractal-flow/constants'
import {
  neonGlowStroke,
  fitCanvas,
  createCanvasLoop,
  clamp01,
} from '@/lib/fractal-flow/canvas-math'
import {
  strokeSeljukStar,
  strokeSeljukOctagonProminent,
  seljukOuterVertex,
} from '@/lib/fractal-flow/seljuk-star'

export type ScrollZoomPalette = {
  bg: string
  neon: string
  gold: string
  grid: string
}

export type ScrollZoomState = {
  z: number
  target: number
  settledLevel: number
  panelOpacity: number
  isSettled: boolean
}

export type ScrollZoomController = {
  destroy: () => void
  goToLevel: (index: number) => void
  onWheelDelta: (deltaY: number) => void
  getState: () => ScrollZoomState
  subscribe: (fn: (s: ScrollZoomState) => void) => () => void
}

type MountOptions = {
  canvas: HTMLCanvasElement
  palette: ScrollZoomPalette
  levelCount: number
  reducedMotion: boolean
  onState?: (state: ScrollZoomState) => void
}

function computePanelOpacity(z: number, level: number, reduced: boolean, fade: number): number {
  const dist = Math.abs(z - level)
  if (reduced) {
    return level === Math.round(z) ? fade : 0
  }
  // Text only after zoom settles toward integer level
  if (dist > 0.35) return 0
  return clamp01(1 - dist / 0.35)
}

export function mountScrollZoomEngine(opts: MountOptions): ScrollZoomController {
  const { canvas, palette, reducedMotion: reduced } = opts
  const N = Math.max(0, opts.levelCount - 1)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return {
      destroy: () => {},
      goToLevel: () => {},
      onWheelDelta: () => {},
      getState: () => ({
        z: 0,
        target: 0,
        settledLevel: 0,
        panelOpacity: 1,
        isSettled: true,
      }),
      subscribe: () => () => {},
    }
  }

  let z = 0
  let target = 0
  let idle = 0
  let fade = 1
  let dirty = true
  let acc = 0
  let down = false
  let lastY = 0
  let pointerIn = false

  const listeners = new Set<(s: ScrollZoomState) => void>()

  const emit = (): void => {
    const settledLevel = Math.round(z)
    const dist = Math.abs(z - settledLevel)
    const isSettled = dist < 0.04 && idle > 0.35
    const panelOpacity = isSettled
      ? computePanelOpacity(z, settledLevel, reduced, fade)
      : 0
    const state: ScrollZoomState = {
      z,
      target,
      settledLevel: Math.max(0, Math.min(N, settledLevel)),
      panelOpacity,
      isSettled,
    }
    opts.onState?.(state)
    listeners.forEach((fn) => fn(state))
  }

  const draw = (): void => {
    const { w, h } = fitCanvas(canvas, ctx, palette.bg)
    const narrow = w < 520
    const sr = Math.min(w, h) * (narrow ? (w < 400 ? 0.58 : 0.54) : 0.44)
    const cx = w / 2 + (narrow ? 0 : 32)
    const cy = h * (narrow ? 0.28 : 0.48)
    const diag = Math.hypot(w, h)
    const fl = Math.floor(z)
    const prevFade =
      fl > 0 ? computePanelOpacity(z, fl, reduced, fade) : 0

    for (let i = Math.max(0, fl - 1); i <= fl + 8; i++) {
      const rs = sr * Math.pow(STAR_INNER_RATIO, i - z)
      if (rs < 2) break
      if (rs > diag * 1.6) continue
      const rot = -Math.PI / 2 + i * ROT_PER_LEVEL - z * ROT_PER_LEVEL
      const a =
        Math.min(1, rs / 20) *
        (1 - 0.85 * prevFade) *
        (reduced ? (i === Math.round(z) || i === Math.round(z) + 1 ? fade : 0) : 1)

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
          const an = rot + (k * Math.PI) / 4
          const { x, y } = seljukOuterVertex(cx, cy, rs, rot, k)
          strokeSeljukStar(ctx, x, y, rs * 0.08, an, palette.gold, 1, a * 0.65, {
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

    // Progress rail (bottom) — kept away from level nav
    const cur = Math.round(z)
    ctx.fillStyle = palette.grid
    ctx.fillRect(14, h - 18, w - 28, 2)
    ctx.fillStyle = palette.neon
    ctx.fillRect(14, h - 18, ((w - 28) * z) / Math.max(N, 1), 2)
  }

  const goToLevel = (i: number): void => {
    const t = Math.max(0, Math.min(N, i))
    if (reduced) {
      if (t !== target) {
        target = t
        z = t
        fade = 0
      }
    } else {
      target = t
    }
    idle = 0
    dirty = true
    run.kick()
    emit()
  }

  const step = (s: number): void => goToLevel(Math.round(target) + s)

  const applyWheelDelta = (deltaY: number): void => {
    if ((target >= N && deltaY > 0) || (target <= 0 && deltaY < 0)) return
    idle = 0
    if (reduced) {
      acc += deltaY
      if (Math.abs(acc) > 60) {
        step(Math.sign(acc))
        acc = 0
      }
    } else {
      target = Math.max(0, Math.min(N, target + deltaY * 0.0018))
      dirty = true
      run.kick()
    }
    emit()
  }

  const onWheel = (e: WheelEvent): void => {
    if (!pointerIn && document.activeElement !== canvas) return
    e.preventDefault()
    applyWheelDelta(e.deltaY)
  }

  const onEnter = (): void => {
    pointerIn = true
  }
  const onLeave = (): void => {
    pointerIn = false
  }

  const onDown = (e: PointerEvent): void => {
    down = true
    lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
  }
  const onMovePtr = (e: PointerEvent): void => {
    if (!down) return
    const dy = e.clientY - lastY
    lastY = e.clientY
    idle = 0
    if (reduced) {
      acc -= dy
      if (Math.abs(acc) > 50) {
        step(Math.sign(acc))
        acc = 0
      }
    } else {
      target = Math.max(0, Math.min(N, target - dy * 0.006))
      dirty = true
      run.kick()
    }
    emit()
  }
  const onUp = (): void => {
    down = false
  }

  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault()
      step(1)
    }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault()
      step(-1)
    }
  }

  canvas.addEventListener('wheel', onWheel, { passive: false })
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMovePtr)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointerenter', onEnter)
  canvas.addEventListener('pointerleave', onLeave)
  canvas.addEventListener('keydown', onKey)
  canvas.style.touchAction = 'none'
  canvas.tabIndex = 0

  const ro =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          dirty = true
          run.kick()
        })
      : null
  ro?.observe(canvas)

  const run = createCanvasLoop(canvas, (dt) => {
    idle += dt
    if (!reduced) {
      if (idle > 0.38 && !down) {
        const r = Math.round(target)
        if (r !== target) target = r
      }
      const dz = target - z
      if (Math.abs(dz) > 0.0005) {
        z += dz * Math.min(1, dt * 7)
        dirty = true
      } else if (z !== target) {
        z = target
        dirty = true
      }
    } else if (fade < 1) {
      fade = Math.min(1, fade + dt * 4)
      dirty = true
    }
    if (dirty) {
      dirty = false
      draw()
    }
    emit()
  })

  emit()

  return {
    destroy: () => {
      run.stop()
      ro?.disconnect()
      canvas.removeEventListener('wheel', onWheel)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMovePtr)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerenter', onEnter)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('keydown', onKey)
    },
    goToLevel,
    onWheelDelta: applyWheelDelta,
    getState: () => ({
      z,
      target,
      settledLevel: Math.round(z),
      panelOpacity: computePanelOpacity(z, Math.round(z), reduced, fade),
      isSettled: Math.abs(z - Math.round(z)) < 0.04,
    }),
    subscribe: (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
  }
}

export { FRACTAL_HOME_LEVEL_COUNT }