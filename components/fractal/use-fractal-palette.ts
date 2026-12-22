'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

export type FractalPalette = {
  bg: string
  neon: string
  gold: string
  grid: string
}

const DARK_FALLBACK: FractalPalette = {
  bg: 'rgb(5, 9, 11)',
  neon: 'rgb(46, 242, 208)',
  gold: 'rgb(240, 181, 74)',
  grid: 'rgb(20, 48, 44)',
}

function readRgbVar(name: string): string {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
  const [r, g, b] = raw.split(/\s+/).map(Number)
  if ([r, g, b].some((n) => Number.isNaN(n))) return DARK_FALLBACK.bg
  return `rgb(${r}, ${g}, ${b})`
}

function readPalette(): FractalPalette {
  return {
    bg: readRgbVar('--color-background'),
    neon: readRgbVar('--color-neon'),
    gold: readRgbVar('--color-gold'),
    grid: readRgbVar('--color-grid'),
  }
}

/** Canvas palette follows `html.dark` CSS variables (kept in sync with next-themes). */
export function useFractalPalette(): FractalPalette {
  const { resolvedTheme } = useTheme()
  const [palette, setPalette] = useState<FractalPalette>(DARK_FALLBACK)

  useEffect(() => {
    const sync = (): void => {
      setPalette(readPalette())
    }

    sync()
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    return () => observer.disconnect()
  }, [resolvedTheme])

  return palette
}