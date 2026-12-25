/** Inline diagrams wider than the column use horizontal scroll (px) so text stays ≥13px at 1440. */
export const DIAGRAM_INLINE_MIN_WIDTH_PX: Readonly<Record<string, number>> = {
  'enterprise-agentic-ref-arch-main': 1100,
}

export function diagramNeedsInlineScroll(name: string): boolean {
  return name in DIAGRAM_INLINE_MIN_WIDTH_PX
}

export function diagramInlineMinWidth(name: string): number | undefined {
  return DIAGRAM_INLINE_MIN_WIDTH_PX[name]
}