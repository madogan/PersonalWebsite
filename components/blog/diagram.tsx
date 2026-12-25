'use client'

import { Maximize2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTheme } from 'next-themes'
import { DiagramOverlay } from '@/components/blog/diagram-overlay'
import {
  applyDiagramSvgToContainer,
  diagramPublicPath,
} from '@/lib/diagram/apply-svg'
import { cn } from '@/lib/utils'

export type DiagramProps = {
  /** Base filename under public/diagrams/ (without -light/-dark.svg). */
  name: string
  alt: string
  title?: string
  className?: string
}

export function Diagram({ name, alt, title, className }: DiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const expandRef = useRef<HTMLButtonElement>(null)
  const { resolvedTheme } = useTheme()
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const [hasSvg, setHasSvg] = useState(false)

  const isDark = resolvedTheme === 'dark'

  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!containerRef.current) return
      setError(null)
      setHasSvg(false)

      try {
        const path = diagramPublicPath(name, isDark)
        const res = await fetch(path)
        if (!res.ok) throw new Error(`Failed to load diagram (${res.status})`)
        const svg = await res.text()
        if (!cancelled && containerRef.current) {
          applyDiagramSvgToContainer(containerRef.current, svg, 'inline', {
            alt,
            title: title ?? alt,
          })
          setHasSvg(true)
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to render diagram')
        }
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [name, isDark, alt, title])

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
      <DiagramFrame
        className={className}
        containerRef={containerRef}
        expandRef={expandRef}
        hasSvg={hasSvg}
        onExpand={() => setExpanded(true)}
      />
      <DiagramOverlay
        name={name}
        isDark={isDark}
        alt={alt}
        title={title}
        open={expanded}
        onClose={() => setExpanded(false)}
        returnFocusRef={expandRef}
      />
    </>
  )
}

function DiagramFrame({
  className,
  containerRef,
  expandRef,
  hasSvg,
  onExpand,
}: {
  className?: string
  containerRef: React.RefObject<HTMLDivElement | null>
  expandRef: React.RefObject<HTMLButtonElement | null>
  hasSvg: boolean
  onExpand: () => void
}) {
  return (
    <div
      className={cn(
        'diagram-root relative mb-6 overflow-x-hidden rounded-lg border border-notebook-divider bg-foreground/[0.03] p-4',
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
          onClick={onExpand}
        >
          <Maximize2 className="h-4 w-4" aria-hidden />
        </button>
      ) : null}
    </div>
  )
}