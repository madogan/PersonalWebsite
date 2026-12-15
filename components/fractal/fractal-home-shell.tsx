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
import { MotifBackdrop } from '@/components/motifs/motif-backdrop'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

type FractalHomeShellProps = {
  levelLabels: string[]
  tail?: ReactNode
  children: ReactNode
}

const MOTIF_BY_LEVEL = ['M1-c', 'M3-a', 'M3-b', 'M3-c', 'M14-b'] as const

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
  const [navVisible, setNavVisible] = useState(true)
  const navRevealTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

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
        if (s.panelOpacity < 0.25) setNavVisible(false)
        else if (s.isSettled) setNavVisible(true)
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
    const stage = stageRef.current
    if (!stage || !fractalEnabled) return

    const onPanelScroll = (): void => {
      setNavVisible(false)
      if (navRevealTimer.current) clearTimeout(navRevealTimer.current)
      navRevealTimer.current = setTimeout(() => setNavVisible(true), 750)
    }

    stage.addEventListener('scroll', onPanelScroll, true)
    return () => {
      stage.removeEventListener('scroll', onPanelScroll, true)
      if (navRevealTimer.current) clearTimeout(navRevealTimer.current)
    }
  }, [fractalEnabled, activeLevel])

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'End' && activeLevel >= FRACTAL_HOME_LEVEL_COUNT - 1) {
        setExited(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeLevel])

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

  return (
    <>
      <div
        ref={stageRef}
        className="fractal-home-stage relative h-[100dvh] w-full overflow-hidden"
      >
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
        <div className="pointer-events-none absolute inset-0 flex items-end justify-center px-2 pb-[5.25rem] pt-[min(30vh,220px)] md:items-center md:px-6 md:pb-[5.5rem] md:pt-14">
          {levels.map((level, i) => {
            const visible = i === activeLevel && panelOpacity > 0.05
            const style: CSSProperties = {
              opacity: i === activeLevel ? panelOpacity : 0,
            }
            return (
              <div
                key={i}
                className={cn(
                  'absolute flex w-full max-w-3xl justify-center',
                  visible ? 'z-20' : 'z-10'
                )}
                style={style}
              >
                <FractalReadablePanel visible={visible} className="pointer-events-auto">
                  {level}
                </FractalReadablePanel>
              </div>
            )
          })}
        </div>
        <FractalLevelNav
          labels={levelLabels}
          active={activeLevel}
          visible={navVisible}
          onSelect={(i) => {
            canvasRef.current?.focus()
            controllerRef.current?.goToLevel(i)
            setNavVisible(true)
          }}
        />
        <div className="pointer-events-auto absolute bottom-2 right-3 font-mono text-[10px] text-muted md:bottom-3">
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
      <div className="fractal-tail">{tail}</div>
    </>
  )
}