'use client'

import { ThemeToggle } from '@/components/ui/theme-toggle'

export function ThemeTogglePlacement() {
  return (
    <div className="no-print fixed right-4 top-4 z-50">
      <ThemeToggle />
    </div>
  )
}