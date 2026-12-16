'use client'

import { cn } from '@/lib/utils'

type FractalLevelNavProps = {
  labels: string[]
  active: number
  onSelect: (index: number) => void
  placement?: 'docked' | 'floating'
}

export function FractalLevelNav({
  labels,
  active,
  onSelect,
  placement = 'floating',
}: FractalLevelNavProps) {
  const docked = placement === 'docked'

  return (
    <nav
      className={cn(
        'fractal-level-nav no-print pointer-events-auto font-mono text-[11px]',
        docked
          ? 'w-full shrink-0 border-t border-grid bg-panel px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden'
          : 'fixed bottom-6 right-6 z-40 hidden flex-col gap-0.5 rounded-sm border border-grid bg-panel px-3 py-3 text-xs shadow-lg md:flex',
      )}
      aria-label="Section levels"
    >
      <div
        className={cn(
          'flex gap-1',
          docked ? 'max-w-full overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden' : 'flex-col'
        )}
      >
        {labels.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => onSelect(i)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-sm px-2 py-1.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon',
              i === active ? 'bg-neon/15 text-gold' : 'text-muted hover:text-neon'
            )}
          >
            <span className="text-neon/80">{String(i + 1).padStart(2, '0')}</span>
            <span className={cn(docked ? 'ml-1' : 'ml-1.5', !docked && 'inline')}>
              {label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  )
}