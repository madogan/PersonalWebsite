'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { runViewTransition } from '@/lib/fractal-flow/view-transition'
import { cn } from '@/lib/utils'

type StarTransitionLinkProps = {
  href: string
  slug: string
  children: ReactNode
  className?: string
}

export function StarTransitionLink({
  href,
  slug,
  children,
  className,
}: StarTransitionLinkProps) {
  const router = useRouter()

  return (
    <Link
      href={href}
      className={cn('star-tile block focus:outline-none focus-visible:ring-2 focus-visible:ring-neon', className)}
      style={{ viewTransitionName: `post-${slug}` } as React.CSSProperties}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        window.dispatchEvent(new Event('blog-star-expand'))
        runViewTransition(() => {
          router.push(href)
        })
      }}
    >
      {children}
    </Link>
  )
}