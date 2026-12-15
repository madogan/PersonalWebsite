'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { octagonUnfoldClip } from '@/lib/fractal-flow/scroll-progress'
import { clamp01 } from '@/lib/fractal-flow/canvas-math'
import { FractalPanelProvider } from '@/components/fractal/fractal-panel-context'
import { useFractalScroll } from '@/components/fractal/fractal-scroll-context'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

type FractalScrollSectionProps = {
  index: number
  children: ReactNode
  className?: string
  /** Extra top space so the fixed star stays visible behind hero copy. */
  heroSlot?: boolean
}

export function FractalScrollSection({
  index,
  children,
  className,
  heroSlot = false,
}: FractalScrollSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const { registerSection, remeasureSections, activeIndex } = useFractalScroll()
  const reducedMotion = usePrefersReducedMotion()
  const [unfold, setUnfold] = useState(reducedMotion ? 1 : 0)
  const [settled, setSettled] = useState(reducedMotion)

  useEffect(() => {
    registerSection(index, sectionRef.current)
    const el = sectionRef.current
    if (!el) return () => registerSection(index, null)

    const ro = new ResizeObserver(() => remeasureSections())
    ro.observe(el)
    return () => {
      ro.disconnect()
      registerSection(index, null)
    }
  }, [index, registerSection, remeasureSections])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || reducedMotion) return

    const update = (): void => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const visible = Math.min(rect.bottom, vh) - Math.max(rect.top, 0)
      const ratio = clamp01(visible / Math.min(vh, rect.height))
      const enter = clamp01((vh * 0.55 - rect.top) / (vh * 0.45))
      const p = Math.max(ratio * 0.35, enter)
      setUnfold(clamp01(p))
      setSettled(rect.top < vh * 0.42 && rect.bottom > vh * 0.35)
    }

    update()
    const io = new IntersectionObserver(() => update(), {
      threshold: [0, 0.15, 0.35, 0.55, 0.75, 1],
    })
    io.observe(el)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [reducedMotion])

  const clip = reducedMotion ? undefined : octagonUnfoldClip(unfold)
  const scale = reducedMotion ? 1 : 0.92 + 0.08 * unfold
  const textOpacity = reducedMotion ? 1 : clamp01((unfold - 0.55) / 0.35)

  return (
    <section
      ref={sectionRef}
      data-fractal-level={index}
      className={cn(
        'fractal-scroll-section relative z-10 scroll-mt-24 py-10 md:scroll-mt-28 md:py-16',
        heroSlot && 'min-h-[min(70dvh,780px)] content-end',
        settled || activeIndex === index ? 'is-settled' : '',
        className
      )}
    >
      <FractalPanelProvider active={settled || reducedMotion}>
        <div
          className="fractal-unfold-panel mx-auto max-w-3xl will-change-[clip-path,transform]"
          style={{
            clipPath: clip,
            transform: `scale(${scale})`,
          }}
        >
          <div className="fractal-unfold-surface fractal-readable-panel relative isolate overflow-visible rounded-sm border border-grid bg-panel shadow-lg">
            <div
              className="fractal-unfold-content fractal-panel-inner relative z-10 px-4 py-5 md:px-8 md:py-7"
              style={{ opacity: textOpacity }}
            >
              {children}
            </div>
          </div>
        </div>
      </FractalPanelProvider>
    </section>
  )
}