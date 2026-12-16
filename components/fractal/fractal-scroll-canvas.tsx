'use client'

import { useEffect, useRef } from 'react'
import { drawStarField } from '@/lib/fractal-flow/draw-star-field'
import { computeScrollLinkedZ } from '@/lib/fractal-flow/scroll-progress'
import { createCanvasLoop, fitCanvas } from '@/lib/fractal-flow/canvas-math'
import { useFractalPalette } from '@/components/fractal/use-fractal-palette'
import { useFractalScroll } from '@/components/fractal/fractal-scroll-context'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'

export function FractalScrollCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const palette = useFractalPalette()
  const reducedMotion = usePrefersReducedMotion()
  const { remeasureSections, setScrollState } = useFractalScroll()
  const zRef = useRef(0)

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let paused = false
    const visibilityIo = new IntersectionObserver(
      (entries) => {
        paused = !entries[0]?.isIntersecting
        if (!paused) run.kick()
      },
      { threshold: 0 }
    )
    visibilityIo.observe(canvas)

    let dirty = true
    let lastZ = -1
    let blogSectionPaused = false

    const measure = (): void => {
      const anchors = remeasureSections()
      const scrollY = window.scrollY
      const vh = window.innerHeight
      const { z, activeIndex } = computeScrollLinkedZ(anchors, scrollY, vh)
      zRef.current = z
      setScrollState(z, activeIndex)

      const last = anchors[anchors.length - 1]
      blogSectionPaused = activeIndex >= 2
      if (last) {
        const pastFractal =
          scrollY > last.top + last.height - vh * 0.25
        paused = pastFractal || blogSectionPaused
      } else {
        paused = blogSectionPaused
      }
    }

    const run = createCanvasLoop(canvas, () => {
      if (paused) {
        if (blogSectionPaused && dirty) {
          const { w, h } = fitCanvas(canvas, ctx, 'transparent')
          ctx.clearRect(0, 0, w, h)
          dirty = false
        }
        return
      }
      if (dirty || Math.abs(zRef.current - lastZ) > 0.001) {
        dirty = false
        lastZ = zRef.current
        drawStarField(ctx, canvas, zRef.current, palette)
      }
    })

    const onScroll = (): void => {
      measure()
      dirty = true
      run.kick()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    measure()
    dirty = true
    run.kick()

    return () => {
      run.stop()
      visibilityIo.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [palette, reducedMotion, remeasureSections, setScrollState])

  if (reducedMotion) return null

  return (
    <div className="fractal-star-canvas pointer-events-none fixed inset-0 -z-10" aria-hidden>
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  )
}