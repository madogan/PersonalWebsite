'use client'

import {
  Children,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'
import {
  mountScrollZoomEngine,
  type ScrollZoomController,
} from '@/lib/fractal-flow/scroll-zoom-engine'
import { FRACTAL_HOME_LEVEL_COUNT } from '@/lib/fractal-flow/constants'
import { FractalReadablePanel } from '@/components/fractal/fractal-readable-panel'
import { FractalLevelNav } from '@/components/fractal/fractal-level-nav'
import { useFractalPalette } from '@/components/fractal/use-fractal-palette'
import { useFractalStageMetrics } from '@/hooks/use-fractal-stage-metrics'
import { MotifBackdrop } from '@/components/motifs/motif-backdrop'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

type FractalHomeShellProps = {
  levelLabels: string[]
  tail?: ReactNode
  children: ReactNode
}

const MOTIF_BY_LEVEL = ['M1-c', 'M3-a', 'M3-b', 'M3-c', 'M14-b'] as const
/** Mobile: blog + experience use full panel slot height. */
const MOBILE_FILL_LEVELS = new Set([2, 3])

export function FractalHomeShell({
  levelLabels,
  tail,
  children,
}: FractalHomeShellProps) {
  const reducedMotion = usePrefersReducedMotion()
  const palette = useFractalPalette()
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controllerRef = useRef<ScrollZoomController | null>(null)
  const [activeLevel, setActiveLevel] = useState(0)
  const [panelOpacity, setPanelOpacity] = useState(1)
  const [exited, setExited] = useState(false)

  useFractalStageMetrics(stageRef)

  const levels = useMemo(
    () =>
      Children.toArray(children).filter((child) =>
        isValidElement(child)
      ) as ReactElement[],
    [children]
  )

  const fractalEnabled = !reducedMotion && !exited

  useEffect(() => {
    if (!fractalEnabled) return
    const canvas = canvasRef.current
    if (!canvas) return

    const stage = stageRef.current
    const controller = mountScrollZoomEngine({
      canvas,
      palette,
      levelCount: FRACTAL_HOME_LEVEL_COUNT,
      reducedMotion: false,
      onState: (s) => {
        setActiveLevel(s.settledLevel)
        setPanelOpacity(s.panelOpacity)
      },
    })
    controllerRef.current = controller

    const onWheel = (e: WheelEvent): void => {
      e.preventDefault()
      controller.onWheelDelta(e.deltaY)
    }
    stage?.addEventListener('wheel', onWheel, { passive: false })

    const onGo = (e: Event): void => {
      const detail = (e as CustomEvent<number>).detail
      if (typeof detail === 'number') controller.goToLevel(detail)
    }
    window.addEventListener('fractal-go-level', onGo)

    return () => {
      stage?.removeEventListener('wheel', onWheel)
      window.removeEventListener('fractal-go-level', onGo)
      controller.destroy()
      controllerRef.current = null
    }
  }, [fractalEnabled, palette])

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'End' && activeLevel >= FRACTAL_HOME_LEVEL_COUNT - 1) {
        setExited(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeLevel])

  const goLevel = (i: number): void => {
    canvasRef.current?.focus()
    controllerRef.current?.goToLevel(i)
  }

  if (!fractalEnabled) {
    return (
      <div className="fractal-static-flow">
        {levels.map((level, i) => (
          <div key={i}>{level}</div>
        ))}
        {tail}
      </div>
    )
  }

  const stageStyle: CSSProperties = {
    height:
      'calc(100dvh - var(--fractal-site-chrome, 5.75rem) - env(safe-area-inset-bottom, 0px))',
  }

  return (
    <>
      <div
        ref={stageRef}
        className="fractal-home-stage relative flex w-full flex-col overflow-hidden md:block md:h-[100dvh]"
        style={stageStyle}
      >
        <div className="fractal-stage-main relative min-h-0 flex-1 md:absolute md:inset-0">
          <MotifBackdrop
            id={MOTIF_BY_LEVEL[activeLevel] ?? 'M1-c'}
            className="pointer-events-none absolute inset-0 opacity-[0.12] max-md:inset-x-0 max-md:bottom-auto max-md:top-0 max-md:h-[42%] max-md:opacity-[0.16]"
            animated={!reducedMotion}
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full touch-none"
            aria-hidden
          />
          <div className="pointer-events-none absolute inset-0 px-2 pb-2 pt-[min(30vh,220px)] md:flex md:items-center md:px-6 md:pb-[5.5rem] md:pt-14">
            {levels.map((level, i) => {
              const visible = i === activeLevel && panelOpacity > 0.05
              const fillSlot = MOBILE_FILL_LEVELS.has(i)
              const style: CSSProperties = {
                opacity: i === activeLevel ? panelOpacity : 0,
              }
              return (
                <div
                  key={i}
                  className={cn(
                    'absolute inset-x-2 bottom-2 top-[min(30vh,220px)] flex max-h-none justify-center',
                    fillSlot ? 'max-md:items-stretch' : 'max-md:items-end',
                    'md:inset-0 md:items-center',
                    visible ? 'z-20' : 'z-10'
                  )}
                  style={style}
                >
                  <FractalReadablePanel
                    visible={visible}
                    mobileFillSlot={fillSlot}
                    className="pointer-events-auto max-md:w-full md:mx-auto"
                  >
                    {level}
                  </FractalReadablePanel>
                </div>
              )
            })}
          </div>
          <div className="pointer-events-auto absolute bottom-2 right-3 hidden font-mono text-[10px] text-muted md:block">
            {activeLevel + 1}/{FRACTAL_HOME_LEVEL_COUNT}
            {activeLevel >= FRACTAL_HOME_LEVEL_COUNT - 1 ? (
              <button
                type="button"
                className="ml-2 text-neon underline"
                onClick={() => setExited(true)}
              >
                continue ↓
              </button>
            ) : null}
          </div>
        </div>

        <FractalLevelNav
          labels={levelLabels}
          active={activeLevel}
          placement="docked"
          onSelect={goLevel}
        />
        <FractalLevelNav
          labels={levelLabels}
          active={activeLevel}
          placement="floating"
          onSelect={goLevel}
        />
      </div>
      <div className="fractal-tail">{tail}</div>
    </>
  )
}