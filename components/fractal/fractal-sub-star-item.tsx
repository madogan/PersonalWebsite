'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { clamp01 } from '@/lib/fractal-flow/canvas-math'
import {
  seljukStarInterlacePathD,
  seljukStarOctagonPathD,
} from '@/lib/fractal-flow/seljuk-star'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

type FractalSubStarItemProps = {
  index: number
  children: ReactNode
  className?: string
}

/** Nested card bloom: corner badge outside the text column (no overlap). */
export function FractalSubStarItem({
  index,
  children,
  className,
}: FractalSubStarItemProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reducedMotion = usePrefersReducedMotion()
  const [p, setP] = useState(reducedMotion ? 1 : 0)

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion) return

    const update = (): void => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const visibleTop = Math.max(rect.top, 0)
      const visibleBottom = Math.min(rect.bottom, vh)
      const visiblePx = Math.max(0, visibleBottom - visibleTop)
      const targetPx = Math.min(rect.height, vh * 0.28)
      const base = clamp01(visiblePx / Math.max(targetPx, 1))
      const stagger = Math.min(index * 0.05, 0.4)
      let prog = clamp01((base - stagger) / Math.max(1 - stagger, 0.2))

      const atPageEnd =
        document.documentElement.scrollHeight - (window.scrollY + vh) <= 4
      if (atPageEnd && visiblePx > 0) {
        prog = 1
      }
      setP(prog)
    }

    update()
    const io = new IntersectionObserver(update, { threshold: [0, 0.25, 0.5, 1] })
    io.observe(el)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [index, reducedMotion])

  const scale = reducedMotion ? 1 : 0.96 + 0.04 * p
  const opacity = reducedMotion ? 1 : clamp01((p - 0.2) / 0.55)
  const badgeOpacity = reducedMotion ? 0.85 : clamp01((p - 0.65) / 0.35)

  return (
    <div
      ref={ref}
      className={cn('fractal-sub-star-item relative overflow-visible', className)}
      style={{
        transform: scale === 1 ? undefined : `scale(${scale})`,
        opacity,
      }}
    >
      <span
        className="fractal-sub-star-badge pointer-events-none absolute right-0 top-0 z-20 h-4 w-4 origin-center"
        aria-hidden
        style={{
          opacity: badgeOpacity,
          transform: `translate(50%, -50%) scale(${0.35 + 0.65 * p})`,
        }}
      >
        <svg viewBox="0 0 24 24" className="h-full w-full text-gold" fill="none">
          <path
            d={seljukStarInterlacePathD(12, 12, 10, -Math.PI / 2)}
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d={seljukStarOctagonPathD(12, 12, 10, -Math.PI / 2)}
            stroke="currentColor"
            strokeWidth="0.85"
            opacity="0.65"
          />
        </svg>
      </span>
      {children}
    </div>
  )
}