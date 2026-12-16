'use client'

export function supportsViewTransitions(): boolean {
  return typeof document !== 'undefined' && 'startViewTransition' in document
}

export function runViewTransition(update: () => void | Promise<void>): void {
  if (!supportsViewTransitions()) {
    void update()
    return
  }
  document.startViewTransition(() => update())
}