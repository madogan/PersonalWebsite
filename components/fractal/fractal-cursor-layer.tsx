'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { mountCursorGrowth } from '@/lib/fractal-flow/cursor-growth'
import { useFractalPalette } from '@/components/fractal/use-fractal-palette'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'

/** P3 cursor growth — home route only (no tiled watermark on blog/other pages). */
export function FractalCursorLayer() {
  const pathname = usePathname()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const palette = useFractalPalette()
  const reducedMotion = usePrefersReducedMotion()
  const homeOnly = pathname === '/'

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || reducedMotion || !homeOnly) return

    const pointerFine = window.matchMedia('(pointer: fine)').matches

    const engine = mountCursorGrowth({
      canvas,
      palette: { ...palette, bg: 'transparent' },
      reducedMotion,
      pointerFine,
      ambientGrid: false,
    })

    return () => engine.destroy()
  }, [palette, reducedMotion, homeOnly])

  if (reducedMotion || !homeOnly) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
      aria-hidden
    />
  )
}