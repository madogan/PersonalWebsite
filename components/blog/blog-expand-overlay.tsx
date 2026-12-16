'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import {
  mountExpandOverlay,
  originFromExpandDetail,
} from '@/lib/fractal-flow/expand-overlay'
import {
  BLOG_STAR_EXPAND_EVENT,
  type BlogStarExpandDetail,
} from '@/components/blog/star-transition-link'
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
    const onExpand = (e: Event): void => {
      const detail = (e as CustomEvent<BlogStarExpandDetail>).detail
      if (!detail) {
        engine.play()
        return
      }
      engine.play(originFromExpandDetail(detail))
    }
    window.addEventListener(BLOG_STAR_EXPAND_EVENT, onExpand)
    return () => {
      window.removeEventListener(BLOG_STAR_EXPAND_EVENT, onExpand)
      engine.destroy()
    }
  }, [palette, reducedMotion, pathname])

  if (reducedMotion) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full opacity-0 transition-opacity duration-150 data-[active=true]:opacity-100"
      aria-hidden
    />
  )
}