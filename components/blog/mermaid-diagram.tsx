'use client'

import { Maximize2 } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useTheme } from 'next-themes'
import { MermaidDiagramOverlay } from '@/components/blog/mermaid-diagram-overlay'
import {
  applyMermaidSvgToContainer,
  renderMermaidSvg,
} from '@/lib/mermaid/render-mermaid'
import { cn } from '@/lib/utils'

type MermaidDiagramProps = {
  chart: string
  className?: string
}

export function MermaidDiagram({ chart, className }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const expandRef = useRef<HTMLButtonElement>(null)
  const id = useId().replace(/:/g, '')
  const { resolvedTheme } = useTheme()
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [hasSvg, setHasSvg] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function render() {
      if (!containerRef.current || !chart.trim()) {
        return
      }

      setError(null)
      setHasSvg(false)

      try {
        const isDark = resolvedTheme === 'dark'
        const svg = await renderMermaidSvg(chart, id, isDark, 'inline')
        if (!cancelled && containerRef.current) {
          applyMermaidSvgToContainer(containerRef.current, svg, 'inline')
          setHasSvg(true)
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to render diagram')
        }
      }
    }

    void render()

    return () => {
      cancelled = true
    }
  }, [chart, id, resolvedTheme])

  if (error) {
    return (
      <div
        className={cn(
          'mb-4 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive',
          className
        )}
        role="alert"
      >
        Diagram could not be rendered.
      </div>
    )
  }

  return (
    <>
      <div
        className={cn(
          'mermaid-diagram-root relative mb-6 overflow-x-hidden rounded-lg border border-notebook-divider bg-foreground/[0.03] p-4',
          className
        )}
      >
        <div ref={containerRef} className="min-w-0 [&_svg]:max-w-full" />
        {hasSvg ? (
          <button
            ref={expandRef}
            type="button"
            className={cn(
              'absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-sm',
              'border border-grid/80 bg-panel/95 text-muted shadow-sm backdrop-blur-sm',
              'opacity-90 transition hover:border-neon/50 hover:text-neon',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-panel'
            )}
            aria-label="Enlarge diagram to fullscreen"
            title="Enlarge diagram"
            onClick={() => setExpanded(true)}
          >
            <Maximize2 className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </div>
      <MermaidDiagramOverlay
        chart={chart}
        open={expanded}
        onClose={() => setExpanded(false)}
        returnFocusRef={expandRef}
      />
    </>
  )
}