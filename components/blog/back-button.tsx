'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { runViewTransition } from '@/lib/fractal-flow/view-transition'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { dispatchBlogCollapse } from '@/components/blog/star-transition-link'
import { cn } from '@/lib/utils'

type BackButtonProps = {
  /** Article slug for P2 collapse; omit for simple list navigation. */
  slug?: string
  label?: string
  href?: string
}

const btnClass = cn(
  'no-print sticky z-40 mb-6 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
  'top-[calc(var(--fractal-site-chrome,5.75rem)+0.35rem)]',
  'border border-grid bg-panel/95',
  'transition-colors duration-200 hover:border-neon/50 focus:outline-none',
  'focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-background',
  'group'
)

export function BackButton({
  slug,
  label = 'Go back',
  href = '/blog',
}: BackButtonProps) {
  const router = useRouter()
  const reducedMotion = usePrefersReducedMotion()

  if (!slug) {
    return (
      <Link href={href} className={btnClass} aria-label={label} title={label}>
        <ArrowLeft
          className={cn(
            'h-5 w-5 text-foreground transition-colors group-hover:text-neon'
          )}
        />
        <span className="sr-only">{label}</span>
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={() => {
        const go = () => router.back()
        if (reducedMotion) {
          go()
          return
        }
        try {
          sessionStorage.setItem('blog-vt-ui-back', '1')
        } catch {
          /* ignore */
        }
        dispatchBlogCollapse(slug)
        runViewTransition(go, ['blog-collapse'])
      }}
      className={btnClass}
      aria-label={label}
      title={label}
    >
      <ArrowLeft
        className={cn('h-5 w-5 text-foreground transition-colors group-hover:text-neon')}
      />
      <span className="sr-only">{label}</span>
    </button>
  )
}