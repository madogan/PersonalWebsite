'use client'

import { useEffect, type ReactNode } from 'react'
import {
  FractalScrollProvider,
  useFractalScroll,
} from '@/components/fractal/fractal-scroll-context'
import { FractalScrollCanvas } from '@/components/fractal/fractal-scroll-canvas'
import { FractalScrollNav } from '@/components/fractal/fractal-scroll-nav'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'

type FractalScrollHomeProps = {
  levelLabels: string[]
  tail?: ReactNode
  children: ReactNode
}

function FractalScrollHomeInner({
  levelLabels,
  tail,
  children,
}: FractalScrollHomeProps) {
  const reducedMotion = usePrefersReducedMotion()
  const { rootRef } = useFractalScroll()

  useEffect(() => {
    document.documentElement.classList.add('fractal-native-scroll')
    return () => document.documentElement.classList.remove('fractal-native-scroll')
  }, [])

  if (reducedMotion) {
    return (
      <div className="fractal-static-flow relative pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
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