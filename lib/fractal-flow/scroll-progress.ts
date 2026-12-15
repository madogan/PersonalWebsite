import { clamp01 } from '@/lib/fractal-flow/canvas-math'

export type SectionAnchor = { index: number; top: number; height: number }

/** Continuous fractal depth from native scroll + section geometry. */
export function computeScrollLinkedZ(
  sections: SectionAnchor[],
  scrollY: number,
  viewportH: number
): { z: number; activeIndex: number; sectionProgress: number } {
  if (sections.length === 0) {
    return { z: 0, activeIndex: 0, sectionProgress: 0 }
  }

  const anchor = scrollY + viewportH * 0.38
  let activeIndex = 0
  let sectionProgress = 0

  for (let i = 0; i < sections.length; i++) {
    const { top, height } = sections[i]
    const bottom = top + height
    if (anchor >= top && anchor < bottom) {
      activeIndex = i
      sectionProgress = clamp01((anchor - top) / Math.max(height, 1))
      const z = i + sectionProgress
      return { z, activeIndex, sectionProgress }
    }
    if (anchor >= bottom) activeIndex = i
  }

  const last = sections[sections.length - 1]
  sectionProgress = clamp01((anchor - last.top) / Math.max(last.height, 1))
  return {
    z: sections.length - 1 + sectionProgress,
    activeIndex: sections.length - 1,
    sectionProgress,
  }
}

/** Symmetric 8-point clip polygon (no hooked arms); 0 = collapsed at top center, 1 = open rect. */
export function octagonUnfoldClip(progress: number): string {
  const p = clamp01(progress)
  if (p >= 0.995) return 'inset(0% round 2px)'
  const cx = 50
  const cy = 18 - 8 * (1 - p)
  const rx = 2 + 48 * p
  const ry = 2 + 46 * p
  const pts: string[] = []
  for (let k = 0; k < 8; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 4
    const x = cx + Math.cos(a) * rx
    const y = cy + Math.sin(a) * ry
    pts.push(`${x}% ${y}%`)
  }
  return `polygon(${pts.join(', ')})`
}