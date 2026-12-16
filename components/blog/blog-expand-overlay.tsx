'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import {
  mountExpandOverlay,
  originFromExpandDetail,
  originFromSlugElement,
  readBlogVtOrigin,
} from '@/lib/fractal-flow/expand-overlay'
import {
  BLOG_STAR_COLLAPSE_EVENT,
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
        engine.playForward()
        return
      }
      engine.playForward(originFromExpandDetail(detail))
    }

    const onCollapse = (e: Event): void => {
      const detail = (e as CustomEvent<BlogStarExpandDetail | { slug: string }>).detail
      const slug = detail && 'slug' in detail ? detail.slug : null
      const stored = slug ? readBlogVtOrigin(slug) : null
      const fromDom = slug ? originFromSlugElement(slug) : null
      const origin =
        fromDom ??
        (stored ? originFromExpandDetail(stored) : undefined)
      engine.playReverse(origin)
    }

    window.addEventListener(BLOG_STAR_EXPAND_EVENT, onExpand)
    window.addEventListener(BLOG_STAR_COLLAPSE_EVENT, onCollapse)
    return () => {
      window.removeEventListener(BLOG_STAR_EXPAND_EVENT, onExpand)
      window.removeEventListener(BLOG_STAR_COLLAPSE_EVENT, onCollapse)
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