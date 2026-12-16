'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { runViewTransition } from '@/lib/fractal-flow/view-transition'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

type PageTransitionProps = {
  children: React.ReactNode
}

function isArticlePath(path: string): boolean {
  return (
    path.startsWith('/blog/') &&
    path !== '/blog' &&
    !path.includes('opengraph-image')
  )
}

function isBlogListPath(path: string): boolean {
  return path === '/blog' || path === '/'
}

function transitionTypes(
  from: string,
  to: string
): string[] {
  if (isArticlePath(from) && isBlogListPath(to)) return ['blog-collapse']
  if (isBlogListPath(from) && isArticlePath(to)) return ['blog-expand']
  return ['page']
}

function applyChildrenUpdate(
  update: () => void,
  reducedMotion: boolean,
  types: string[]
): void {
  if (reducedMotion) {
    update()
    return
  }
  const active = (document as Document & { viewTransition?: unknown })
    .viewTransition
  if (active) {
    update()
    return
  }
  runViewTransition(update, types)
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname()
  const prevPath = useRef(pathname)
  const reducedMotion = usePrefersReducedMotion()
  const [displayChildren, setDisplayChildren] = useState(children)
  const isFirst = useRef(true)

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      prevPath.current = pathname
      setDisplayChildren(children)
      return
    }

    const from = prevPath.current
    prevPath.current = pathname
    const types = transitionTypes(from, pathname)

    applyChildrenUpdate(() => setDisplayChildren(children), reducedMotion, types)
  }, [pathname, children, reducedMotion])

  return (
    <div
      className={cn(
        'page-transition-root relative z-[2]',
        reducedMotion && 'transition-opacity duration-300'
      )}
    >
      {displayChildren}
    </div>
  )
}