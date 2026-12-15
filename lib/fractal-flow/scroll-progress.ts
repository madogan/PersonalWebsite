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

const CHAMFER_PX = 14

/** Full panel mask: rectangle with symmetric chamfered corners (≤16px). */
export function chamferedPanelClip(chamferPx = CHAMFER_PX): string {
  const c = Math.min(16, Math.max(6, chamferPx))
  return `polygon(${c}px 0, calc(100% - ${c}px) 0, 100% ${c}px, 100% calc(100% - ${c}px), calc(100% - ${c}px) 100%, ${c}px 100%, 0 calc(100% - ${c}px), 0 ${c}px)`
}

/** Unfold from center to full chamfered panel (progress 0→1). */
export function panelUnfoldClip(progress: number): string {
  const p = clamp01(progress)
  if (p >= 0.998) return chamferedPanelClip(CHAMFER_PX)
  const edge = (1 - p) * 44
  const round = 4 + 10 * p
  return `inset(${edge}% round ${round}px)`
}

/** @deprecated use panelUnfoldClip */
export function octagonUnfoldClip(progress: number): string {
  return panelUnfoldClip(progress)
}

/** Section comfortably in view — panel should be fully open. */
export function isSectionAtRest(
  rect: DOMRect,
  viewportH: number,
  scrollY: number,
  sectionTop: number
): boolean {
  const anchorY = scrollY + viewportH * 0.36
  const inBand = anchorY >= sectionTop && anchorY <= sectionTop + rect.height
  const visible =
    rect.top <= viewportH * 0.22 && rect.bottom >= viewportH * 0.48
  return inBand || visible
}