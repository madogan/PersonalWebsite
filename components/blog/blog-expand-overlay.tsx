'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { mountExpandOverlay } from '@/lib/fractal-flow/expand-overlay'
import { useFractalPalette } from '@/components/fractal/use-fractal-palette'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'

/** P2 star subdivide burst during blog navigation (View Transition companion). */
export function BlogExpandOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const palette = useFractalPalette()
  const reducedMotion = usePrefersReducedMotion()
  const pathname = usePathname()

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const engine = mountExpandOverlay({ canvas, palette, reducedMotion })
    const onExpand = (): void => engine.play()
    window.addEventListener('blog-star-expand', onExpand)
    return () => {
      window.removeEventListener('blog-star-expand', onExpand)
      engine.destroy()
    }
  }, [palette, reducedMotion, pathname])

  if (reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full opacity-0 transition-opacity data-[active=true]:opacity-100"
      aria-hidden
    />
  )
}