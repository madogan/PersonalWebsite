'use client'

import { useFractalScroll } from '@/components/fractal/fractal-scroll-context'
import { cn } from '@/lib/utils'

type FractalScrollNavProps = {
  labels: string[]
}

export function FractalScrollNav({ labels }: FractalScrollNavProps) {
  const { sections, activeIndex, scrollZ } = useFractalScroll()
  const maxZ = Math.max(labels.length - 1, 1)
  const progress = Math.min(1, scrollZ / maxZ)

  const scrollToLevel = (index: number): void => {
    const anchor = sections.find((s) => s.index === index)
    if (!anchor) return
    window.scrollTo({ top: anchor.top - 72, behavior: 'smooth' })
  }

  return (
    <>
      <div
        className="fractal-scroll-progress pointer-events-none fixed inset-x-0 bottom-[calc(3.25rem+env(safe-area-inset-bottom,0px))] z-30 mx-3 h-0.5 overflow-hidden rounded-full bg-grid/80 md:hidden"
        aria-hidden
      >
        <div
          className="h-full bg-neon transition-[width] duration-150 ease-out"
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      <nav
        className="fractal-level-nav no-print fixed inset-x-0 bottom-0 z-40 border-t border-grid bg-panel px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:bottom-6 md:left-auto md:right-6 md:w-auto md:border md:pb-2"
        aria-label="Section levels"
      >
        <div className="flex gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] md:flex-col [&::-webkit-scrollbar]:hidden">
          {labels.map((label, i) => (
            <button
              key={label}
              type="button"
              onClick={() => scrollToLevel(i)}
              className={cn(
                'shrink-0 rounded-sm px-2 py-1.5 font-mono text-[11px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neon md:text-xs',
                i === activeIndex ? 'bg-neon/15 text-gold' : 'text-muted hover:text-neon'
              )}
            >
              <span className="text-neon/80">{String(i + 1).padStart(2, '0')}</span>
              <span className="ml-1">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  )
}