'use client'

import { useEffect, type ReactNode } from 'react'
import {
  FractalScrollProvider,
  useFractalScroll,
} from '@/components/fractal/fractal-scroll-context'
import { FractalScrollCanvas } from '@/components/fractal/fractal-scroll-canvas'
import { FractalScrollNav } from '@/components/fractal/fractal-scroll-nav'
import { MotifBackdrop } from '@/components/motifs/motif-backdrop'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'

type FractalScrollHomeProps = {
  levelLabels: string[]
  tail?: ReactNode
  children: ReactNode
}

const MOTIF_BY_LEVEL = ['M1-c', 'M3-a', 'M3-b', 'M3-c', 'M14-b'] as const

function FractalScrollHomeInner({
  levelLabels,
  tail,
  children,
}: FractalScrollHomeProps) {
  const reducedMotion = usePrefersReducedMotion()
  const { activeIndex, rootRef } = useFractalScroll()

  useEffect(() => {
    document.documentElement.classList.add('fractal-native-scroll')
    return () => document.documentElement.classList.remove('fractal-native-scroll')
  }, [])

  if (reducedMotion) {
    return (
      <div className="fractal-static-flow relative pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
        <div
          className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[38%] max-md:block md:hidden"
          aria-hidden
        >
          <MotifBackdrop id="M1-c" className="h-full opacity-[0.12]" />
        </div>
        <div className="relative z-10">{children}</div>
        <div className="fractal-tail relative z-10">{tail}</div>
        <FractalScrollNav labels={levelLabels} />
      </div>
    )
  }

  return (
    <>
      <FractalScrollCanvas />
      <div
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 max-md:h-[38%] md:hidden"
        aria-hidden
      >
        <MotifBackdrop
          id={MOTIF_BY_LEVEL[activeIndex] ?? 'M1-c'}
          className="h-full opacity-[0.14]"
        />
      </div>
      <div
        ref={rootRef}
        className="fractal-scroll-root relative isolate z-10 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] md:pb-8"
      >
        {children}
        <div className="fractal-tail relative z-10 pb-4">{tail}</div>
      </div>
      <FractalScrollNav labels={levelLabels} />
    </>
  )
}

export function FractalScrollHome(props: FractalScrollHomeProps) {
  return (
    <FractalScrollProvider>
      <FractalScrollHomeInner {...props} />
    </FractalScrollProvider>
  )
}