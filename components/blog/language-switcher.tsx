'use client'

import Link from 'next/link'
import { Languages } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getBlogUi } from '@/lib/blog-ui'

type LanguageSwitcherProps = {
  currentLocale: 'en' | 'tr'
  alternateLocale?: 'en' | 'tr'
  alternateSlug?: string
  className?: string
}

export function LanguageSwitcher({
  currentLocale,
  alternateLocale,
  alternateSlug,
  className,
}: LanguageSwitcherProps) {
  if (!alternateLocale || !alternateSlug) {
    return null
  }

  const ui = getBlogUi(currentLocale)
  const displayText =
    alternateLocale === 'tr' ? ui.readInTurkish : ui.readInEnglish

  return (
    <Link
      href={`/blog/${alternateSlug}`}
      className={cn(
        'flex items-center gap-2',
        'text-sm font-medium text-accent',
        'transition-colors duration-200 hover:text-foreground',
        'rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2',
        className
      )}
      aria-label={`Read this post in ${alternateLocale === 'tr' ? 'Turkish' : 'English'}`}
      title={`Read this post in ${alternateLocale === 'tr' ? 'Turkish' : 'English'}`}
      hrefLang={alternateLocale}
    >
      <Languages className="h-5 w-5" />
      <span>{displayText}</span>
    </Link>
  )
}