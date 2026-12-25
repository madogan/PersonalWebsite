'use client'

import { Maximize2, Minus, Plus, X } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock'
import { useFocusTrap } from '@/hooks/use-focus-trap'
import {
  diagramPublicPath,
  expandedSvgPixelSize,
} from '@/lib/diagram/apply-svg'
import { cn } from '@/lib/utils'

const MIN_SCALE = 0.04
const MAX_SCALE = 4
const DIAGRAM_FONT_PX = 15
const MIN_LABEL_PX = 10
/** Tailwind `sm` — match mobile overlay fit-on-open to narrow viewports. */
const NARROW_VIEWPORT_MQ = '(max-width: 639px)'

function isNarrowViewport(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia(NARROW_VIEWPORT_MQ).matches
}

function viewportFitPadding(narrow: boolean): { padX: number; padY: number } {
  if (typeof window === 'undefined') return { padX: 24, padY: 24 }
  const style = getComputedStyle(document.documentElement)
  const env = (name: string): number => Number.parseFloat(style.getPropertyValue(name)) || 0
  const safeX =
    env('env(safe-area-inset-left)') + env('env(safe-area-inset-right)')
  const safeY =
    env('env(safe-area-inset-top)') + env('env(safe-area-inset-bottom)')
  if (narrow) {
    return { padX: 12 + safeX, padY: 12 + safeY }
  }
  return { padX: 24, padY: 24 }
}

type DiagramOverlayProps = {
  name: string
  alt: string
  title?: string
  open: boolean
  onClose: () => void
  returnFocusRef: React.RefObject<HTMLButtonElement | null>
}

function pickThemeImg(
  light: HTMLImageElement | null,
  dark: HTMLImageElement | null
): HTMLImageElement | null {
  if (typeof document === 'undefined') return light
  return document.documentElement.classList.contains('dark') ? dark : light
}

export function DiagramOverlay({
  name,
  alt,
  title,
  open,
  onClose,
  returnFocusRef,
}: DiagramOverlayProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const lightImgRef = useRef<HTMLImageElement>(null)
  const darkImgRef = useRef<HTMLImageElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [mounted, setMounted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [scale, setScale] = useState(1)
  const [translate, setTranslate] = useState({ x: 0, y: 0 })
  const dragRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(
    null
  )
  const pinchRef = useRef<{ dist: number; scale: number } | null>(null)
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
      const narrow = isNarrowViewport()
      const { padX, padY } = viewportFitPadding(narrow)
      const fitWidth = (rect.width - padX) / Math.max(renderWidth, 1)
      const fitHeight = (rect.height - padY) / Math.max(renderHeight, 1)
      const fitAll = clampScale(Math.min(fitWidth, fitHeight))
      const minReadable = MIN_LABEL_PX / DIAGRAM_FONT_PX
      const initial = clampScale(Math.max(fitWidth, minReadable))
      return { initial, fitAll }
    },
    []
  )

  const applyOpenFit = useCallback(
    (renderWidth: number, renderHeight: number): void => {
      const { initial, fitAll } = computeOverlayScales(renderWidth, renderHeight)
      fitAllRef.current = fitAll
      const scale = isNarrowViewport() ? fitAll : initial
      setScale(scale)
      setTranslate({ x: 0, y: 0 })
    },
    [computeOverlayScales]
  )

  const fitToImage = useCallback(
    (img: HTMLImageElement): void => {
      const natural = {
        width: img.naturalWidth,
        height: img.naturalHeight,
      }
      const sized = expandedSvgPixelSize(natural)
      setSvgRenderedSize({ width: sized.renderWidth, height: sized.renderHeight })
      requestAnimationFrame(() => {
        applyOpenFit(sized.renderWidth, sized.renderHeight)
      })
    },
    [applyOpenFit]
  )

  const fitVisibleImage = useCallback((): void => {
    const img = pickThemeImg(lightImgRef.current, darkImgRef.current)
    if (img && img.naturalWidth > 0) fitToImage(img)
  }, [fitToImage])

  useEffect(() => {
    if (!open) return
    setSvgRenderedSize(null)
    setError(null)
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
    if (!open) return
    fitVisibleImage()
  }, [open, name, fitVisibleImage])

  useEffect(() => {
    if (!open) return
    const vp = viewportRef.current
    if (!vp) return

    const refitForViewport = (): void => {
      const size = svgRenderedSize
      if (!size) return
      const { fitAll } = computeOverlayScales(size.width, size.height)
      fitAllRef.current = fitAll
      if (isNarrowViewport()) {
        setScale(fitAll)
        setTranslate({ x: 0, y: 0 })
      }
    }

    const ro = new ResizeObserver(() => {
      requestAnimationFrame(refitForViewport)
    })
    ro.observe(vp)

    const mq = window.matchMedia(NARROW_VIEWPORT_MQ)
    const onMq = (): void => {
      requestAnimationFrame(refitForViewport)
    }
    mq.addEventListener('change', onMq)
    window.visualViewport?.addEventListener('resize', onMq)

    return () => {
      ro.disconnect()
      mq.removeEventListener('change', onMq)
      window.visualViewport?.removeEventListener('resize', onMq)
    }
  }, [open, svgRenderedSize, computeOverlayScales])

  const onImgLoad = (which: 'light' | 'dark') => (e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget
    const active = pickThemeImg(lightImgRef.current, darkImgRef.current)
    if (active === el && el.naturalWidth > 0) {
      fitToImage(el)
    } else if (which === 'light' && !document.documentElement.classList.contains('dark')) {
      fitToImage(el)
    } else if (which === 'dark' && document.documentElement.classList.contains('dark')) {
      fitToImage(el)
    }
  }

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

  const srcLight = diagramPublicPath(name, false)
  const srcDark = diagramPublicPath(name, true)
  const imgStyle = svgRenderedSize
    ? { width: svgRenderedSize.width, height: svgRenderedSize.height }
    : undefined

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
                className="absolute left-1/2 top-1/2 will-change-transform"
                style={{
                  transform: `translate(calc(-50% + ${translate.x}px), calc(-50% + ${translate.y}px)) scale(${scale})`,
                  transformOrigin: 'center center',
                }}
              >
                <img
                  ref={lightImgRef}
                  src={srcLight}
                  alt={alt}
                  title={title ?? alt}
                  draggable={false}
                  data-diagram-theme="light"
                  className="pointer-events-none block max-w-none dark:hidden"
                  style={imgStyle}
                  onLoad={onImgLoad('light')}
                  onError={() => setError('Failed to load diagram')}
                />
                <img
                  ref={darkImgRef}
                  src={srcDark}
                  alt={alt}
                  title={title ?? alt}
                  draggable={false}
                  data-diagram-theme="dark"
                  className="pointer-events-none hidden max-w-none dark:block"
                  style={imgStyle}
                  onLoad={onImgLoad('dark')}
                  onError={() => setError('Failed to load diagram')}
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