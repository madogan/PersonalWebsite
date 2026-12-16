'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { runViewTransition } from '@/lib/fractal-flow/view-transition'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

type PageTransitionProps = {
  children: React.ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname()
  const reducedMotion = usePrefersReducedMotion()
  const [displayChildren, setDisplayChildren] = useState(children)
  const isFirst = useRef(true)

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      setDisplayChildren(children)
      return
    }

    if (reducedMotion) {
      setDisplayChildren(children)
      return
    }

    runViewTransition(() => {
      setDisplayChildren(children)
    })
  }, [pathname, children, reducedMotion])

  return (
    <div className={cn('page-transition-root relative z-[2]', reducedMotion && 'transition-opacity duration-300')}>
      {displayChildren}
    </div>
  )
}