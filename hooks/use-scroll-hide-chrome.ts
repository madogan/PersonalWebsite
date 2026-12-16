'use client'

import { useEffect, useRef, useState } from 'react'

/** Hide chrome on scroll down; reveal on scroll up or near top. */
export function useScrollHideChrome(thresholdPx = 10): boolean {
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)
  const ticking = useRef(false)

  useEffect(() => {
    lastY.current = window.scrollY
    const onScroll = (): void => {
      if (ticking.current) return
      ticking.current = true
      requestAnimationFrame(() => {
        const y = window.scrollY
        const delta = y - lastY.current
        if (y < 64) {
          setHidden(false)
        } else if (delta > thresholdPx) {
          setHidden(true)
        } else if (delta < -thresholdPx) {
          setHidden(false)
        }
        lastY.current = y
        ticking.current = false
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [thresholdPx])

  return hidden
}