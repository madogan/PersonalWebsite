const PI = Math.PI

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

export function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t))
}

export function starPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  R: number,
  ratio: number,
  rot: number
): void {
  ctx.beginPath()
  for (let k = 0; k < 16; k++) {
    const a = rot + (k * PI) / 8
    const r = k % 2 === 0 ? R : R * ratio
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    if (k === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

export function neonGlowStroke(
  ctx: CanvasRenderingContext2D,
  color: string,
  width: number,
  alpha: number
): void {
  const al = Math.max(0, Math.min(1, alpha))
  if (al <= 0.003) return
  ctx.strokeStyle = color
  ctx.globalAlpha = 0.14 * al
  ctx.lineWidth = width * 4.5
  ctx.stroke()
  ctx.globalAlpha = 0.95 * al
  ctx.lineWidth = width
  ctx.stroke()
  ctx.globalAlpha = 1
}

export function fitCanvas(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  bg: string
): { w: number; h: number; dpr: number } {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = canvas.clientWidth || 600
  const h = canvas.clientHeight || 420
  const W = Math.round(w * dpr)
  const H = Math.round(h * dpr)
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W
    canvas.height = H
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.globalAlpha = 1
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  return { w, h, dpr }
}

export function createCanvasLoop(
  canvas: HTMLCanvasElement,
  tick: (dt: number) => void
): { stop: () => void; kick: () => void } {
  let raf = 0
  let last = 0
  let visible = true
  let alive = true

  const frame = (ts: number): void => {
    raf = 0
    const dt = last ? Math.min((ts - last) / 1000, 0.1) : 0
    last = ts
    tick(dt)
    if (visible && alive) raf = requestAnimationFrame(frame)
    else last = 0
  }

  const kick = (): void => {
    if (!raf && alive) raf = requestAnimationFrame(frame)
  }

  let io: IntersectionObserver | null = null
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true
      if (visible) kick()
    })
    io.observe(canvas)
  }

  let hidden = false
  const onVis = (): void => {
    hidden = document.hidden
    if (!hidden && visible) kick()
  }
  document.addEventListener('visibilitychange', onVis)

  kick()
  return {
    stop: (): void => {
      alive = false
      if (raf) cancelAnimationFrame(raf)
      io?.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    },
    kick,
  }
}