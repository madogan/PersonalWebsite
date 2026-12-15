import { cn } from '@/lib/utils'

type FractalReadablePanelProps = {
  visible: boolean
  children: React.ReactNode
  className?: string
  dimPattern?: boolean
}

/** Solid/semi-opaque reading surface — text never scales with the star zoom. */
export function FractalReadablePanel({
  visible,
  children,
  className,
  dimPattern = true,
}: FractalReadablePanelProps) {
  return (
    <div
      className={cn(
        'fractal-readable-panel relative max-h-[min(72vh,720px)] w-full max-w-3xl overflow-y-auto rounded-sm border border-grid shadow-lg',
        'bg-panel/95 backdrop-blur-md supports-[backdrop-filter]:bg-panel/90',
        dimPattern && 'fractal-panel-scrim',
        'motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-out',
        visible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        className
      )}
      aria-hidden={!visible}
    >
      <div className="relative z-10 px-5 py-6 md:px-8 md:py-8">{children}</div>
    </div>
  )
}