'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

type BackButtonProps = {
  label?: string
  href?: string
}

/** Paginated blog archive only — articles use header back. */
export function BackButton({
  label = 'Go back',
  href = '/blog',
}: BackButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        'no-print mb-6 inline-flex h-10 w-10 items-center justify-center rounded-lg',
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
    </Link>
  )
}