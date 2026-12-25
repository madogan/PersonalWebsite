'use client'

import { Maximize2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { DiagramOverlay } from '@/components/blog/diagram-overlay'
import { diagramPublicPath } from '@/lib/diagram/apply-svg'
import { diagramUsesWideInline } from '@/lib/diagram/config'
import { cn } from '@/lib/utils'

export type DiagramProps = {
  /** Base filename under public/diagrams/ (without -light/-dark.svg). */
  name: string
  alt: string
  title?: string
  className?: string
}

const diagramImgClass = 'mx-auto h-auto w-full max-w-full object-contain'

export function Diagram({ name, alt, title, className }: DiagramProps) {
  const expandRef = useRef<HTMLButtonElement>(null)
  const [expanded, setExpanded] = useState(false)

  const srcLight = diagramPublicPath(name, false)
  const srcDark = diagramPublicPath(name, true)
  const wideInline = diagramUsesWideInline(name)

  return (
    <>
      <div
        className={cn(
          wideInline &&
            'relative left-1/2 mb-6 w-[min(96vw,72rem)] max-w-none -translate-x-1/2',
          !wideInline && 'mb-6'
        )}
      >
      <div
        className={cn(
          'diagram-root relative overflow-x-hidden rounded-lg border border-notebook-divider bg-foreground/[0.03] p-4',
          className
        )}
      >
        {/* Theme via html.dark (next-themes), not resolvedTheme — avoids hydration sticking on light */}
        <img
          src={srcLight}
          alt={alt}
          title={title ?? alt}
          decoding="async"
          loading="eager"
          data-diagram-theme="light"
          className={cn(diagramImgClass, 'dark:hidden')}
        />
        <img
          src={srcDark}
          alt={alt}
          title={title ?? alt}
          decoding="async"
          loading="eager"
          data-diagram-theme="dark"
          className={cn(diagramImgClass, 'hidden dark:block')}
        />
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
      </div>
      </div>
      <DiagramOverlay
        name={name}
        alt={alt}
        title={title}
        open={expanded}
        onClose={() => setExpanded(false)}
        returnFocusRef={expandRef}
      />
    </>
  )
}