'use client'

import { Maximize2, Minus, Plus, X } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { useTheme } from 'next-themes'
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock'
import { useFocusTrap } from '@/hooks/use-focus-trap'
import {
  applyMermaidSvgToContainer,
  renderMermaidSvg,
} from '@/lib/mermaid/render-mermaid'
import { cn } from '@/lib/utils'

const MIN_SCALE = 0.04
const MAX_SCALE = 4
/** Expanded Mermaid theme font (see render-mermaid expanded mode). */
const MERMAID_EXPANDED_FONT_PX = 16
const MIN_LABEL_PX = 10

type MermaidDiagramOverlayProps = {
  chart: string
  open: boolean
  onClose: () => void
  returnFocusRef: React.RefObject<HTMLButtonElement | null>
}

export function MermaidDiagramOverlay({
  chart,
  open,
  onClose,
  returnFocusRef,
}: MermaidDiagramOverlayProps) {
  const id = useId().replace(/:/g, '')
  const dialogRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const svgHostRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [scale, setScale] = useState(1)
  const [translate, setTranslate] = useState({ x: 0, y: 0 })
  const dragRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(
    null
  )
  const pinchRef = useRef<{ dist: number; scale: number } | null>(null)
  const initialFitRef = useRef(1)
  const fitAllRef = useRef(1)
  const [svgRenderedSize, setSvgRenderedSize] = useState<{
    width: number
    height: number
  } | null>(null)

  useBodyScrollLock(open)
  useFocusTrap(dialogRef, open)

  useEffect(() => setMounted(true), [])

  const clampScale = (s: number): number =>
    Math.min(MAX_SCALE, Math.max(MIN_SCALE, s))

  const resetToFitAll = useCallback((): void => {
    setScale(fitAllRef.current)
    setTranslate({ x: 0, y: 0 })
  }, [])

  const computeOverlayScales = useCallback(
    (renderWidth: number, renderHeight: number): { initial: number; fitAll: number } => {
      const vp = viewportRef.current
      if (!vp) return { initial: 1, fitAll: 1 }
      const rect = vp.getBoundingClientRect()
      const pad = 24
      const fitWidth = (rect.width - pad) / Math.max(renderWidth, 1)
      const fitHeight = (rect.height - pad) / Math.max(renderHeight, 1)
      const fitAll = clampScale(Math.min(fitWidth, fitHeight))
      const minReadable = MIN_LABEL_PX / MERMAID_EXPANDED_FONT_PX
      const initial = clampScale(Math.max(fitWidth, minReadable))
      return { initial, fitAll }
    },
    []
  )

  useEffect(() => {
    if (!open) return
    setSvgRenderedSize(null)
    const t = window.setTimeout(() => closeRef.current?.focus(), 0)
    return () => window.clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const wasOpenRef = useRef(false)
  useEffect(() => {
    if (wasOpenRef.current && !open) {
      returnFocusRef.current?.focus()
    }
    wasOpenRef.current = open
  }, [open, returnFocusRef])

  useEffect(() => {
    if (!open || !svgHostRef.current || !chart.trim()) return
    let cancelled = false
    setError(null)

    void (async () => {
      try {
        const isDark = resolvedTheme === 'dark'
        const svg = await renderMermaidSvg(chart, id, isDark, 'expanded')
        if (cancelled || !svgHostRef.current) return
        const metrics = applyMermaidSvgToContainer(
          svgHostRef.current,
          svg,
          'expanded'
        )
        if (metrics) {
          setSvgRenderedSize({
            width: metrics.renderWidth,
            height: metrics.renderHeight,
          })
          svgHostRef.current.dataset.renderWidth = String(metrics.renderWidth)
          svgHostRef.current.dataset.renderHeight = String(metrics.renderHeight)
          requestAnimationFrame(() => {
            if (cancelled) return
            const { initial, fitAll } = computeOverlayScales(
              metrics.renderWidth,
              metrics.renderHeight
            )
            initialFitRef.current = initial
            fitAllRef.current = fitAll
            setScale(initial)
            setTranslate({ x: 0, y: 0 })
          })
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Failed to render diagram')
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [chart, id, open, resolvedTheme, computeOverlayScales])

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (e.button !== 0) return
    const target = e.target as HTMLElement
    if (target.closest('button')) return
    viewportRef.current?.setPointerCapture(e.pointerId)
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      tx: translate.x,
      ty: translate.y,
    }
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>): void => {
    if (!dragRef.current) return
    const dx = e.clientX - dragRef.current.x
    const dy = e.clientY - dragRef.current.y
    setTranslate({
      x: dragRef.current.tx + dx,
      y: dragRef.current.ty + dy,
    })
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>): void => {
    dragRef.current = null
    try {
      viewportRef.current?.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }

  const onWheel = (e: ReactWheelEvent<HTMLDivElement>): void => {
    e.preventDefault()
    const delta = e.deltaY > 0 ? -0.08 : 0.08
    setScale((s) => clampScale(s + delta))
  }

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>): void => {
    if (e.touches.length === 2) {
      dragRef.current = null
      const [a, b] = [e.touches[0], e.touches[1]]
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
      pinchRef.current = { dist, scale }
      return
    }
    if (e.touches.length === 1) {
      pinchRef.current = null
      const t = e.touches[0]
      dragRef.current = {
        x: t.clientX,
        y: t.clientY,
        tx: translate.x,
        ty: translate.y,
      }
    }
  }

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>): void => {
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault()
      const [a, b] = [e.touches[0], e.touches[1]]
      const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
      const ratio = dist / pinchRef.current.dist
      setScale(clampScale(pinchRef.current.scale * ratio))
      return
    }
    if (e.touches.length === 1 && dragRef.current && !pinchRef.current) {
      e.preventDefault()
      const t = e.touches[0]
      const dx = t.clientX - dragRef.current.x
      const dy = t.clientY - dragRef.current.y
      setTranslate({
        x: dragRef.current.tx + dx,
        y: dragRef.current.ty + dy,
      })
    }
  }

  const onTouchEnd = (): void => {
    dragRef.current = null
    pinchRef.current = null
  }

  if (!mounted || !open) return null

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Enlarged diagram"
      className="fixed inset-0 z-[100] flex flex-col"
    >
      <button
        type="button"
        className="absolute inset-0 bg-background/85 backdrop-blur-sm"
        aria-label="Close enlarged diagram"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative z-[1] m-auto flex h-[min(94vh,900px)] w-[min(96vw,1200px)] flex-col',
          'rounded-sm border border-grid bg-panel shadow-2xl'
        )}
      >
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-grid px-3 py-2">
          <p className="min-w-0 flex-1 font-mono text-meta text-muted">
            <Maximize2 className="mr-1 inline h-3.5 w-3.5 sm:mr-1.5" aria-hidden />
            <span className="hidden sm:inline">
              Enlarged diagram — drag to pan, pinch or scroll to zoom
            </span>
            <span className="sm:hidden">Diagram</span>
            {svgRenderedSize ? (
              <span className="ml-2 hidden text-[11px] opacity-70 sm:inline">
                ({Math.round(svgRenderedSize.width)}×{Math.round(svgRenderedSize.height)}px)
              </span>
            ) : null}
          </p>
          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              className="rounded-sm border border-grid p-1.5 text-foreground hover:border-neon/50 hover:text-neon focus:outline-none focus-visible:ring-2 focus-visible:ring-neon sm:p-2"
              aria-label="Zoom out"
              onClick={() => setScale((s) => clampScale(s - 0.15))}
            >
              <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              className="rounded-sm border border-grid p-1.5 text-foreground hover:border-neon/50 hover:text-neon focus:outline-none focus-visible:ring-2 focus-visible:ring-neon sm:p-2"
              aria-label="Zoom in"
              onClick={() => setScale((s) => clampScale(s + 0.15))}
            >
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
            <button
              type="button"
              className="rounded-sm border border-grid px-1.5 py-1 font-mono text-[10px] text-muted hover:border-neon/50 hover:text-neon focus:outline-none focus-visible:ring-2 focus-visible:ring-neon sm:px-2 sm:py-2 sm:text-[11px]"
              onClick={resetToFitAll}
            >
              Fit all
            </button>
            <button
              ref={closeRef}
              type="button"
              className="rounded-sm border border-grid p-2 text-foreground hover:border-neon/50 hover:text-neon focus:outline-none focus-visible:ring-2 focus-visible:ring-neon"
              aria-label="Close enlarged diagram"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>
        <div
          ref={viewportRef}
          className="relative min-h-0 flex-1 cursor-grab overflow-hidden active:cursor-grabbing"
          style={{ touchAction: 'none' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={onWheel}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {error ? (
            <p className="p-6 text-sm text-destructive" role="alert">
              Diagram could not be rendered.
            </p>
          ) : (
            <div className="absolute inset-0 overflow-hidden">
              <div
                className="absolute left-1/2 top-4 will-change-transform md:top-6"
                style={{
                  transform: `translate(calc(-50% + ${translate.x}px), ${translate.y}px) scale(${scale})`,
                  transformOrigin: 'top center',
                }}
              >
                <div
                  ref={svgHostRef}
                  className="inline-block text-foreground [&_svg]:block [&_svg]:text-foreground"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}