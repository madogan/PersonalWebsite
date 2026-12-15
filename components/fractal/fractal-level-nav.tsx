'use client'

import { cn } from '@/lib/utils'

type FractalLevelNavProps = {
  labels: string[]
  active: number
  onSelect: (index: number) => void
}

export function FractalLevelNav({ labels, active, onSelect }: FractalLevelNavProps) {
  return (
    <nav
      className="fractal-level-nav no-print pointer-events-auto fixed bottom-4 left-1/2 z-40 flex max-w-[min(100vw-1.5rem,28rem)] -translate-x-1/2 gap-1 rounded-sm border border-grid bg-panel/95 px-2 py-2 font-mono text-[11px] shadow-lg backdrop-blur-sm md:bottom-6 md:left-auto md:right-6 md:translate-x-0 md:flex-col md:gap-0.5 md:px-3 md:py-3 md:text-xs"
      aria-label="Section levels"
    >
      {labels.map((label, i) => (
        <button
          key={label}
          type="button"
          onClick={() => onSelect(i)}
          className={cn(
            'whitespace-nowrap rounded-sm px-2 py-1.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon',
            i === active ? 'bg-neon/15 text-gold' : 'text-muted hover:text-neon'
          )}
        >
          <span className="text-neon/80">{String(i + 1).padStart(2, '0')}</span>
          <span className="hidden sm:inline md:ml-1.5">{label}</span>
        </button>
      ))}
    </nav>
  )
}