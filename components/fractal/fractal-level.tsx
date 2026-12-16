import type { ReactNode } from 'react'

export function FractalLevel({
  index,
  children,
}: {
  index: number
  children: ReactNode
}) {
  return <div data-fractal-level={index}>{children}</div>
}