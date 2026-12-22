'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'

type MermaidDiagramProps = {
  chart: string
  className?: string
}

export function MermaidDiagram({ chart, className }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const id = useId().replace(/:/g, '')
  const { resolvedTheme } = useTheme()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function render() {
      if (!containerRef.current || !chart.trim()) {
        return
      }

      setError(null)

      try {
        const mermaid = (await import('mermaid')).default
        const isDark = resolvedTheme === 'dark'

        const neonTheme = {
          primaryColor: isDark ? '#1a2332' : '#e8f4fc',
          primaryTextColor: isDark ? '#e2e8f0' : '#0f172a',
          primaryBorderColor: isDark ? '#22d3ee' : '#0891b2',
          lineColor: isDark ? '#94a3b8' : '#475569',
          secondaryColor: isDark ? '#0f172a' : '#f1f5f9',
          tertiaryColor: isDark ? '#1e293b' : '#ffffff',
          fontSize: '13px',
        }

        mermaid.initialize({
          startOnLoad: false,
          theme: 'base',
          securityLevel: 'strict',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          themeVariables: neonTheme,
          flowchart: {
            htmlLabels: true,
            curve: 'basis',
            padding: 12,
            nodeSpacing: 28,
            rankSpacing: 36,
          },
        })

        const { svg } = await mermaid.render(`mermaid-${id}`, chart.trim())

        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg
          const svgEl = containerRef.current.querySelector('svg')
          if (svgEl) {
            svgEl.setAttribute('role', 'img')
            svgEl.classList.add('mx-auto', 'h-auto')
            svgEl.removeAttribute('height')
            const viewBox = svgEl.getAttribute('viewBox')
            if (viewBox) {
              const parts = viewBox.split(/\s+/).map(Number)
              if (parts.length === 4 && parts[2] > 0) {
                svgEl.style.minWidth = `${Math.min(parts[2], 720)}px`
              }
            }
            svgEl.style.width = '100%'
            svgEl.style.maxWidth = 'none'
          }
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
    <div
      className={cn(
        'mb-6 overflow-x-auto rounded-lg border border-notebook-divider bg-foreground/[0.03] p-4',
        className
      )}
    >
      <div ref={containerRef} className="min-w-0 [&_svg]:max-w-full" />
    </div>
  )
}