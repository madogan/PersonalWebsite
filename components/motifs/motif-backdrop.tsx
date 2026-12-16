'use client'

import Image from 'next/image'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

const MOTIF_IDS = new Set([
  'M1-a',
  'M1-b',
  'M1-c',
  'M3-a',
  'M3-b',
  'M3-c',
  'M5-a',
  'M5-b',
  'M6-a',
  'M6-b',
  'M14-a',
  'M14-b',
])

type MotifBackdropProps = {
  id: string
  className?: string
  animated?: boolean
}

export function MotifBackdrop({ id, className, animated = true }: MotifBackdropProps) {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  if (!MOTIF_IDS.has(id)) return null

  const light = mounted && resolvedTheme === 'light'
  const suffix = !animated
    ? '.static.svg'
    : light
      ? '.light.svg'
      : '.svg'

  const src = `/motifs/${id}${suffix}`

  return (
    <div className={cn('relative overflow-hidden', className)} aria-hidden>
      <Image
        src={src}
        alt=""
        fill
        unoptimized
        className="object-cover object-center"
        sizes="100vw"
        priority={id === 'M1-c'}
      />
    </div>
  )
}