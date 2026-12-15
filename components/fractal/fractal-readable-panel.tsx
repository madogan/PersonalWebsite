import { FractalPanelProvider } from '@/components/fractal/fractal-panel-context'
import { cn } from '@/lib/utils'

type FractalReadablePanelProps = {
  visible: boolean
  children: React.ReactNode
  className?: string
}

/** Opaque reading surface — no background patterns; motif accents on border only. */
export function FractalReadablePanel({
  visible,
  children,
  className,
}: FractalReadablePanelProps) {
  return (
    <FractalPanelProvider active={visible}>
      <div
        className={cn(
          'fractal-readable-panel relative isolate max-h-[min(68vh,680px)] w-full max-w-3xl overflow-y-auto rounded-sm shadow-lg',
          'motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-out',
          visible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
          className
        )}
        aria-hidden={!visible}
      >
        <div className="fractal-panel-inner relative z-10 px-5 py-6 md:px-8 md:py-7">
          {children}
        </div>
      </div>
    </FractalPanelProvider>
  )
}