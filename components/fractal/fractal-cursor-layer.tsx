'use client'

import { useEffect, useRef } from 'react'
import { mountCursorGrowth } from '@/lib/fractal-flow/cursor-growth'
import { useFractalPalette } from '@/components/fractal/use-fractal-palette'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'

export function FractalCursorLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const palette = useFractalPalette()
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || reducedMotion) return

    const pointerFine = window.matchMedia('(pointer: fine)').matches
    const bg = 'transparent'

    const engine = mountCursorGrowth({
      canvas,
      palette: { ...palette, bg },
      reducedMotion,
      pointerFine,
    })

    return () => engine.destroy()
  }, [palette, reducedMotion])

  if (reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
      aria-hidden
    />
  )
}