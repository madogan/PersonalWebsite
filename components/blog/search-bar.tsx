'use client'

import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

type SearchBarProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search posts...',
}: SearchBarProps) {
  return (
    <div className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-turquoise" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            'relative w-full rounded-kervan-sm border border-border bg-background py-3 pl-12 pr-12',
            'font-sans text-foreground placeholder:text-muted',
            'focus:outline-none focus:ring-2 focus:ring-turquoise focus:ring-offset-2 focus:ring-offset-background',
            'transition-colors duration-200'
          )}
        />
        {value && (
          <button
            onClick={() => onChange('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 transform rounded-md p-1 transition-colors hover:bg-foreground/10"
            aria-label="Clear search"
          >
            <X className="h-4 w-4 text-foreground/60" />
          </button>
        )}
      </div>
    </div>
  )
}
