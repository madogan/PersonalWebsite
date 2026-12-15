'use client'

import { Languages } from 'lucide-react'
import { cn } from '@/lib/utils'

type LocaleFilterProps = {
  value: 'all' | 'en' | 'tr'
  onChange: (value: 'all' | 'en' | 'tr') => void
  className?: string
}

export function LocaleFilter({
  value,
  onChange,
  className,
}: LocaleFilterProps) {
  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <Languages className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-turquoise" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value as 'all' | 'en' | 'tr')}
          className={cn(
            'w-full cursor-pointer appearance-none rounded-kervan-sm border border-border bg-background py-3 pl-12 pr-10',
            'font-sans text-foreground',
            'focus:outline-none focus:ring-2 focus:ring-turquoise focus:ring-offset-2 focus:ring-offset-background',
            'transition-colors duration-200'
          )}
          aria-label="Filter posts by language"
        >
          <option value="all">All Languages</option>
          <option value="en">English</option>
          <option value="tr">Turkish</option>
        </select>
        <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 transform">
          <svg
            className="h-4 w-4 text-foreground/60"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}
