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
          'fractal-readable-panel relative isolate max-h-[min(52vh,540px)] w-full max-w-[calc(100vw-1.25rem)] overflow-y-auto overscroll-contain rounded-sm shadow-lg md:max-h-[min(68vh,680px)] md:max-w-3xl',
          'motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-out',
          visible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
          className
        )}
        aria-hidden={!visible}
      >
        <div className="fractal-panel-inner relative z-10 px-4 py-5 pb-[5.5rem] md:px-8 md:py-7 md:pb-7">
          {children}
        </div>
      </div>
    </FractalPanelProvider>
  )
}