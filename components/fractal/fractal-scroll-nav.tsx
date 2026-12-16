'use client'

import { useState } from 'react'
import { useFractalScroll } from '@/components/fractal/fractal-scroll-context'
import { useScrollHideChrome } from '@/hooks/use-scroll-hide-chrome'
import { cn } from '@/lib/utils'

type FractalScrollNavProps = {
  labels: string[]
}

export function FractalScrollNav({ labels }: FractalScrollNavProps) {
  const { sections, activeIndex, scrollZ } = useFractalScroll()
  const maxZ = Math.max(labels.length - 1, 1)
  const progress = Math.min(1, scrollZ / maxZ)
  const hideOnScroll = useScrollHideChrome(12)
  const [expanded, setExpanded] = useState(false)

  const scrollToLevel = (index: number): void => {
    const anchor = sections.find((s) => s.index === index)
    if (!anchor) return
    window.scrollTo({ top: anchor.top - 72, behavior: 'smooth' })
    setExpanded(false)
  }

  const activeLabel = labels[activeIndex] ?? labels[0]

  return (
    <>
      <div
        className="fractal-scroll-progress pointer-events-none fixed inset-x-0 bottom-0 z-40 h-1 bg-grid/60 pb-[env(safe-area-inset-bottom,0px)] md:z-50 md:h-0.5"
        aria-hidden
      >
        <div
          className="h-full bg-neon transition-[width] duration-150 ease-out"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <nav
        className={cn(
          'fractal-level-nav no-print fixed z-50 font-mono transition-[transform,opacity] duration-300 ease-out',
          'max-md:left-auto max-md:right-3 max-md:bottom-[calc(0.65rem+env(safe-area-inset-bottom,0px))]',
          hideOnScroll && !expanded
            ? 'max-md:translate-y-[140%] max-md:opacity-0 max-md:pointer-events-none'
            : 'max-md:translate-y-0 max-md:opacity-100',
          'md:bottom-8 md:right-6 md:left-auto md:translate-y-0 md:opacity-100'
        )}
        aria-label="Section levels"
      >
        <div className="hidden flex-col gap-1 rounded-sm border border-grid bg-panel p-1 shadow-lg md:flex">
          {labels.map((label, i) => (
            <LevelButton
              key={label}
              index={i}
              label={label}
              active={i === activeIndex}
              onSelect={scrollToLevel}
              compact={false}
            />
          ))}
        </div>

        <div className="md:hidden">
          {!expanded ? (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="rounded-full border border-grid bg-panel/95 px-3 py-1.5 text-[11px] shadow-lg backdrop-blur-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-neon"
            >
              <span className="text-neon/90">{String(activeIndex + 1).padStart(2, '0')}</span>
              <span className="ml-1.5 text-foreground">{activeLabel}</span>
            </button>
          ) : (
            <div className="flex max-w-[min(92vw,20rem)] flex-col gap-0.5 rounded-sm border border-grid bg-panel/98 p-1 shadow-xl backdrop-blur-sm">
              {labels.map((label, i) => (
                <LevelButton
                  key={label}
                  index={i}
                  label={label}
                  active={i === activeIndex}
                  onSelect={scrollToLevel}
                  compact
                />
              ))}
              <button
                type="button"
                className="mt-0.5 px-2 py-1 text-[10px] text-muted"
                onClick={() => setExpanded(false)}
              >
                close
              </button>
            </div>
          )}
        </div>
      </nav>
    </>
  )
}

function LevelButton({
  index,
  label,
  active,
  onSelect,
  compact,
}: {
  index: number
  label: string
  active: boolean
  onSelect: (i: number) => void
  compact: boolean
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      className={cn(
        'rounded-sm text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon',
        compact ? 'px-2 py-1.5 text-[11px]' : 'px-2 py-1.5 text-xs',
        active ? 'bg-neon/15 text-gold' : 'text-muted hover:bg-grid/40 hover:text-neon'
      )}
    >
      <span className="text-neon/80">{String(index + 1).padStart(2, '0')}</span>
      <span className="ml-1">{label}</span>
    </button>
  )
}