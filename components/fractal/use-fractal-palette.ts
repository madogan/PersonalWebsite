'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

export type FractalPalette = {
  bg: string
  neon: string
  gold: string
  grid: string
}

function readRgbVar(name: string): string {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim()
  const [r, g, b] = raw.split(/\s+/).map(Number)
  if ([r, g, b].some((n) => Number.isNaN(n))) return '#04090a'
  return `rgb(${r}, ${g}, ${b})`
}

export function useFractalPalette(): FractalPalette {
  const { resolvedTheme } = useTheme()
  const [palette, setPalette] = useState<FractalPalette>({
    bg: 'rgb(5 9 11)',
    neon: 'rgb(46 242 208)',
    gold: 'rgb(240 181 74)',
    grid: 'rgb(20 48 44)',
  })

  useEffect(() => {
    setPalette({
      bg: readRgbVar('--color-background'),
      neon: readRgbVar('--color-neon'),
      gold: readRgbVar('--color-gold'),
      grid: readRgbVar('--color-grid'),
    })
  }, [resolvedTheme])

  return palette
}