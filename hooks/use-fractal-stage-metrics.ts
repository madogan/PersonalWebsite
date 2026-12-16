'use client'

import { useEffect, useState, type RefObject } from 'react'

/** Pixels from top of viewport to top of fractal stage (status bar + site header). */
export function useFractalStageMetrics(stageRef: RefObject<HTMLElement | null>) {
  const [chromeTopPx, setChromeTopPx] = useState(92)

  useEffect(() => {
    const measure = (): void => {
      const stage = stageRef.current
      if (!stage) return
      const top = stage.getBoundingClientRect().top
      if (top > 0 && top < 240) {
        setChromeTopPx(Math.round(top))
        document.documentElement.style.setProperty('--fractal-site-chrome', `${Math.round(top)}px`)
      }
    }

    measure()
    const ro = new ResizeObserver(measure)
    if (stageRef.current) ro.observe(stageRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [stageRef])

  return { chromeTopPx }
}