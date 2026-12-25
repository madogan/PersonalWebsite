/** Diagrams that break out of the prose column for readable inline text at 1440px. */
const DIAGRAM_WIDE_INLINE = new Set(['enterprise-agentic-ref-arch-main'])

export function diagramUsesWideInline(name: string): boolean {
  return DIAGRAM_WIDE_INLINE.has(name)
}