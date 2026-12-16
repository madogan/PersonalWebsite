'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { BLOG_VT_SLUG_KEY } from '@/lib/fractal-flow/expand-overlay'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { dispatchBlogCollapse } from '@/components/blog/star-transition-link'

/** After list mounts: reverse P2 overlay (browser back or header back). */
export function BlogTransitionCoordinator() {
  const pathname = usePathname()
  const prevPath = useRef(pathname)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const prev = prevPath.current
    prevPath.current = pathname

    if (reducedMotion) return

    const wasArticle =
      prev.startsWith('/blog/') &&
      prev !== '/blog' &&
      !prev.includes('opengraph-image')
    const nowList = pathname === '/blog' || pathname === '/'

    if (!wasArticle || !nowList) return

    const slug =
      sessionStorage.getItem(BLOG_VT_SLUG_KEY) ??
      prev.replace(/^\/blog\//, '').split('/')[0]

    if (!slug) return

    requestAnimationFrame(() => {
      requestAnimationFrame(() => dispatchBlogCollapse(slug))
    })
  }, [pathname, reducedMotion])

  return null
}