'use client'

export function supportsViewTransitions(): boolean {
  return typeof document !== 'undefined' && 'startViewTransition' in document
}

export function runViewTransition(
  update: () => void | Promise<void>,
  types: string[] = ['page']
): void {
  if (!supportsViewTransitions()) {
    void update()
    return
  }
  const start = document.startViewTransition.bind(document) as (
    arg:
      | (() => void | Promise<void>)
      | { update: () => void | Promise<void>; types?: string[] }
  ) => unknown
  try {
    start({ update, types })
  } catch {
    start(update)
  }
}