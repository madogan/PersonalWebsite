'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { runViewTransition } from '@/lib/fractal-flow/view-transition'
import { storeBlogVtOrigin } from '@/lib/fractal-flow/expand-overlay'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

export type BlogStarExpandDetail = {
  slug: string
  x: number
  y: number
  width: number
  height: number
}

export const BLOG_STAR_EXPAND_EVENT = 'blog-star-expand'
export const BLOG_STAR_COLLAPSE_EVENT = 'blog-star-collapse'

export function dispatchBlogCollapse(slug: string): void {
  window.dispatchEvent(
    new CustomEvent(BLOG_STAR_COLLAPSE_EVENT, { detail: { slug } })
  )
}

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
  const reducedMotion = usePrefersReducedMotion()

  return (
    <Link
      href={href}
      className={cn(
        'star-tile block focus:outline-none focus-visible:ring-2 focus-visible:ring-neon',
        className
      )}
      style={
        {
          viewTransitionName: `post-${slug}`,
        } as React.CSSProperties
      }
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        if (reducedMotion) {
          router.push(href)
          return
        }
        const tile = (e.currentTarget as HTMLElement).querySelector(
          '.blog-star-tile'
        ) as HTMLElement | null
        const rect = (tile ?? e.currentTarget).getBoundingClientRect()
        const detail: BlogStarExpandDetail = {
          slug,
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
          width: rect.width,
          height: rect.height,
        }
        storeBlogVtOrigin(slug, detail)
        try {
          sessionStorage.setItem('blog-vt-use-history', '1')
          const returnPath =
            window.location.pathname === '/blog' ||
            window.location.pathname.startsWith('/blog/page')
              ? window.location.pathname + window.location.search
              : '/blog'
          sessionStorage.setItem('blog-vt-return', returnPath)
        } catch {
          /* ignore */
        }
        window.dispatchEvent(
          new CustomEvent<BlogStarExpandDetail>(BLOG_STAR_EXPAND_EVENT, {
            detail,
          })
        )
        runViewTransition(() => {
          router.push(href)
        }, ['blog-expand'])
      }}
    >
      {children}
    </Link>
  )
}