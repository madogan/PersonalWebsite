'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { runViewTransition } from '@/lib/fractal-flow/view-transition'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

type BackButtonProps = {
  label?: string
}

export function BackButton({ label = 'Go back' }: BackButtonProps) {
  const router = useRouter()
  const reducedMotion = usePrefersReducedMotion()

  return (
    <button
      type="button"
      onClick={() => {
        const go = () => router.back()
        if (reducedMotion) {
          go()
          return
        }
        runViewTransition(go, ['blog-expand'])
      }}
      className={cn(
        'no-print fixed left-4 top-4 z-50',
        'inline-flex h-10 w-10 items-center justify-center rounded-lg',
        'border border-grid bg-panel/95',
        'transition-colors duration-200 hover:border-neon/50 focus:outline-none',
        'focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'group'
      )}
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