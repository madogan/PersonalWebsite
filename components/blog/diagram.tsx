'use client'

import { Maximize2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useTheme } from 'next-themes'
import { DiagramOverlay } from '@/components/blog/diagram-overlay'
import {
  diagramInlineMinWidth,
  diagramNeedsInlineScroll,
} from '@/lib/diagram/config'
import { diagramPublicPath } from '@/lib/diagram/apply-svg'
import { cn } from '@/lib/utils'

export type DiagramProps = {
  /** Base filename under public/diagrams/ (without -light/-dark.svg). */
  name: string
  alt: string
  title?: string
  className?: string
}

export function Diagram({ name, alt, title, className }: DiagramProps) {
  const expandRef = useRef<HTMLButtonElement>(null)
  const { resolvedTheme } = useTheme()
  const [expanded, setExpanded] = useState(false)
  const [imgOk, setImgOk] = useState(true)

  const isDark = resolvedTheme === 'dark'
  const src = diagramPublicPath(name, isDark)
  const scroll = diagramNeedsInlineScroll(name)
  const minWidth = diagramInlineMinWidth(name)

  return (
    <>
      <div
        className={cn(
          'diagram-root relative mb-6 rounded-lg border border-notebook-divider bg-foreground/[0.03] p-4',
          scroll ? 'overflow-x-auto' : 'overflow-x-hidden',
          className
        )}
      >
        {scroll ? (
          <p className="mb-2 font-mono text-[11px] text-muted md:text-meta">
            Wide diagram — scroll horizontally or tap enlarge
          </p>
        ) : null}
        {/* Isolated from prose/Tailwind SVG rules — rasterized vector via img */}
        <img
          src={src}
          alt={alt}
          title={title ?? alt}
          decoding="async"
          loading="eager"
          onError={() => setImgOk(false)}
          className={cn(
            'mx-auto h-auto',
            scroll
              ? 'w-auto max-w-none'
              : 'w-full max-w-full object-contain'
          )}
          style={minWidth ? { minWidth: `${minWidth}px` } : undefined}
        />
        {imgOk ? (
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