'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { clamp01 } from '@/lib/fractal-flow/canvas-math'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

type FractalSubStarItemProps = {
  index: number
  children: ReactNode
  className?: string
}

/** Nested card bloom: small M1 corner badge + scale/fade (no text rotation). */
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
      const start = vh * 0.92 - index * 48
      const prog = clamp01((start - rect.top) / 120)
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

  const scale = reducedMotion ? 1 : 0.94 + 0.06 * p
  const opacity = reducedMotion ? 1 : clamp01((p - 0.2) / 0.55)

  return (
    <div
      ref={ref}
      className={cn('fractal-sub-star-item relative', className)}
      style={{
        transform: `scale(${scale})`,
        opacity,
      }}
    >
      <span
        className="fractal-sub-star-badge pointer-events-none absolute -left-1 -top-1 z-10 h-5 w-5 opacity-80"
        aria-hidden
        style={{
          transform: `scale(${0.3 + 0.7 * p})`,
          opacity: clamp01(p * 1.2),
        }}
      >
        <svg viewBox="0 0 24 24" className="h-full w-full text-gold" fill="none">
          <path
            d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
      </span>
      {children}
    </div>
  )
}