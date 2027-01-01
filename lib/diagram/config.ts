/** Diagrams that break out of the prose column for readable inline text at 1440px. */
const DIAGRAM_WIDE_INLINE = new Set([
  'enterprise-agentic-ref-arch-main',
  'openbot-enterprise-stack-overview',
  'openbot-enterprise-stack-part-2-self-hosting',
  'openbot-enterprise-stack-part-3-identity',
])

export function diagramUsesWideInline(name: string): boolean {
  return DIAGRAM_WIDE_INLINE.has(name)
}
