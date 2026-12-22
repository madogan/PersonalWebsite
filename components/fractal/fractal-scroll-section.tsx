'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  isSectionAtRest,
  panelUnfoldClip,
} from '@/lib/fractal-flow/scroll-progress'
import { clamp01 } from '@/lib/fractal-flow/canvas-math'
import { FractalPanelProvider } from '@/components/fractal/fractal-panel-context'
import { useFractalScroll } from '@/components/fractal/fractal-scroll-context'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

const MOUNT_UNFOLD_MS = 600

type FractalScrollSectionProps = {
  index: number
  children: ReactNode
  className?: string
  heroSlot?: boolean
}

export function FractalScrollSection({
  index,
  children,
  className,
  heroSlot = false,
}: FractalScrollSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const sectionTopRef = useRef(0)
  const mountAnimating = useRef(false)
  const mountDone = useRef(false)
  const { registerSection, remeasureSections, activeIndex } = useFractalScroll()
  const reducedMotion = usePrefersReducedMotion()
  const [unfold, setUnfold] = useState(reducedMotion ? 1 : 0)
  const [settled, setSettled] = useState(reducedMotion)

  useEffect(() => {
    registerSection(index, sectionRef.current)
    const el = sectionRef.current
    if (!el) return () => registerSection(index, null)

    const ro = new ResizeObserver(() => {
      const scrollY = window.scrollY
      const rect = el.getBoundingClientRect()
      sectionTopRef.current = rect.top + scrollY
      remeasureSections()
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      registerSection(index, null)
    }
  }, [index, registerSection, remeasureSections])

  useEffect(() => {
    if (reducedMotion) {
      setUnfold(1)
      setSettled(true)
      mountDone.current = true
      return
    }
    const el = sectionRef.current
    if (!el || mountDone.current) return

    const rect = el.getBoundingClientRect()
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) return

    mountAnimating.current = true
    mountDone.current = true
    setUnfold(0)
    setSettled(false)

    const start = performance.now()
    const step = (now: number): void => {
      const t = clamp01((now - start) / MOUNT_UNFOLD_MS)
      const eased = 1 - (1 - t) ** 2
      setUnfold(eased)
      if (t < 1) {
        requestAnimationFrame(step)
      } else {
        setUnfold(1)
        setSettled(true)
        mountAnimating.current = false
      }
    }
    requestAnimationFrame(step)
  }, [reducedMotion])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || reducedMotion) return

    const update = (): void => {
      if (mountAnimating.current) return

      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      const scrollY = window.scrollY
      sectionTopRef.current = rect.top + scrollY

      if (isSectionAtRest(rect, vh, scrollY, sectionTopRef.current)) {
        setUnfold(1)
        setSettled(true)
        return
      }

      const enter = clamp01((vh * 0.7 - rect.top) / (vh * 0.52))
      const u = clamp01(enter)
      setUnfold(u)
      setSettled(u > 0.88)
    }

    update()
    const io = new IntersectionObserver(() => update(), {
      threshold: [0, 0.2, 0.45, 0.7, 1],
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

  const clip = reducedMotion ? undefined : panelUnfoldClip(unfold)
  const scale =
    reducedMotion || settled || unfold >= 0.98 ? 1 : 0.94 + 0.06 * unfold
  const bgOpacity = reducedMotion ? 1 : settled ? 1 : clamp01(unfold / 0.5)
  const textOpacity = reducedMotion
    ? 1
    : settled
      ? 1
      : clamp01((unfold - 0.38) / 0.32)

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
          className="fractal-unfold-outer mx-auto w-full max-w-terminal will-change-transform"
          style={{ transform: scale === 1 ? undefined : `scale(${scale})` }}
        >
          <div className="fractal-unfold-frame relative min-h-[2rem] overflow-visible">
            <div
              className="fractal-unfold-bg fractal-readable-panel pointer-events-none absolute -inset-4 rounded-sm md:-inset-5"
              style={{
                clipPath: clip,
                opacity: bgOpacity,
              }}
              aria-hidden
            />
            <div
              className={cn(
                'fractal-unfold-content fractal-panel-inner relative z-10 px-4 py-5 md:px-8 md:py-7',
                settled && 'is-settled'
              )}
              style={{
                opacity: textOpacity,
                visibility: textOpacity < 0.04 ? 'hidden' : 'visible',
              }}
            >
              {children}
            </div>
          </div>
        </div>
      </FractalPanelProvider>
    </section>
  )
}