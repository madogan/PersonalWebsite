'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  computeScrollLinkedZ,
  type SectionAnchor,
} from '@/lib/fractal-flow/scroll-progress'

type FractalScrollContextValue = {
  registerSection: (index: number, el: HTMLElement | null) => void
  remeasureSections: () => SectionAnchor[]
  sections: SectionAnchor[]
  scrollZ: number
  activeIndex: number
  setScrollState: (z: number, activeIndex: number) => void
  rootRef: React.RefObject<HTMLDivElement | null>
}

const FractalScrollContext = createContext<FractalScrollContextValue | null>(null)

function readAnchors(nodes: Map<number, HTMLElement>): SectionAnchor[] {
  const scrollY = typeof window !== 'undefined' ? window.scrollY : 0
  const sorted = [...nodes.entries()].sort((a, b) => a[0] - b[0])
  const next: SectionAnchor[] = []
  for (const [i, node] of sorted) {
    const rect = node.getBoundingClientRect()
    next.push({
      index: i,
      top: rect.top + scrollY,
      height: rect.height,
    })
  }
  return next
}

export function FractalScrollProvider({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const nodesRef = useRef<Map<number, HTMLElement>>(new Map())
  const [sections, setSections] = useState<SectionAnchor[]>([])
  const [scrollZ, setScrollZ] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)

  const remeasureSections = useCallback((): SectionAnchor[] => {
    const next = readAnchors(nodesRef.current)
    setSections(next)
    return next
  }, [])

  const registerSection = useCallback(
    (index: number, el: HTMLElement | null) => {
      if (el) nodesRef.current.set(index, el)
      else nodesRef.current.delete(index)
      remeasureSections()
    },
    [remeasureSections]
  )

  const setScrollState = useCallback((z: number, active: number) => {
    setScrollZ(z)
    setActiveIndex(active)
  }, [])

  useEffect(() => {
    const sync = (): void => {
      const anchors = remeasureSections()
      if (anchors.length === 0) return
      const root = rootRef.current
      const scrollY = window.scrollY
      const vh = window.innerHeight
      const contentBottom = root
        ? root.getBoundingClientRect().top + scrollY + root.offsetHeight
        : undefined
      const { z, activeIndex: active } = computeScrollLinkedZ(anchors, scrollY, vh, {
        contentBottom,
      })
      setScrollState(z, active)
    }
    window.addEventListener('resize', sync)
    sync()
    return () => window.removeEventListener('resize', sync)
  }, [remeasureSections, setScrollState])

  const value = useMemo(
    () => ({
      registerSection,
      remeasureSections,
      sections,
      scrollZ,
      activeIndex,
      setScrollState,
      rootRef,
    }),
    [
      registerSection,
      remeasureSections,
      sections,
      scrollZ,
      activeIndex,
      setScrollState,
    ]
  )

  return (
    <FractalScrollContext.Provider value={value}>{children}</FractalScrollContext.Provider>
  )
}

export function useFractalScroll(): FractalScrollContextValue {
  const ctx = useContext(FractalScrollContext)
  if (!ctx) throw new Error('useFractalScroll requires FractalScrollProvider')
  return ctx
}