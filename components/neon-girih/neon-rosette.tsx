'use client'

import { useId } from 'react'
import {
  seljukStarInterlacePathD,
  seljukStarOctagonPathD,
} from '@/lib/fractal-flow/seljuk-star'
import { cn } from '@/lib/utils'

type Props = {
  className?: string
}

/** Two overlapping squares — 8-point Seljuk star outline (no {8/3} girih). */
function twoSquareStarPolygon(cx: number, cy: number, outer: number): string {
  const a = outer / Math.SQRT2
  return [
    `${cx},${cy - outer}`,
    `${cx + a},${cy - a}`,
    `${cx + outer},${cy}`,
    `${cx + a},${cy + a}`,
    `${cx},${cy + outer}`,
    `${cx - a},${cy + a}`,
    `${cx - outer},${cy}`,
    `${cx - a},${cy - a}`,
  ].join(' ')
}

/** Eight-point girih rosette — Selçuklu yıldızı, straight straps (no hooked-arm motifs). */
export function NeonRosette({ className }: Props) {
  const uid = useId().replace(/:/g, '')
  const glowId = `neon-glow-${uid}`
  const tileId = `girih-tile-${uid}`
  const cx = 210
  const cy = 210
  const rot = -Math.PI / 2

  return (
    <svg
      viewBox="0 0 420 420"
      className={cn('neon-rosette h-auto w-full', className)}
      role="img"
      aria-label="Neon eight-point Seljuk girih rosette"
    >
      <defs>
        <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern
          id={tileId}
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
        >
          <path
            d={seljukStarInterlacePathD(14, 14, 8, rot)}
            fill="none"
            stroke="#2EF2D0"
            strokeWidth="0.45"
            strokeLinecap="round"
            opacity="0.25"
          />
        </pattern>
      </defs>

      <rect
        x="12"
        y="12"
        width="396"
        height="396"
        className="fill-panel stroke-grid"
        strokeWidth="1"
      />
      <rect x="20" y="20" width="380" height="380" fill={`url(#${tileId})`} />

      <g filter={`url(#${glowId})`} className="neon-rosette-glow">
        <circle
          cx={cx}
          cy={cy}
          r="168"
          fill="none"
          stroke="#2EF2D0"
          strokeWidth="1"
          opacity="0.45"
        />
        <path
          d={seljukStarInterlacePathD(cx, cy, 165, rot)}
          fill="none"
          stroke="#2EF2D0"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={seljukStarOctagonPathD(cx, cy, 165, rot)}
          fill="none"
          stroke="#2EF2D0"
          strokeWidth="0.9"
          opacity="0.65"
        />
        <g fill="none" strokeLinecap="square" strokeWidth="8" opacity="0.9">
          <path d="M210 72 L210 160" stroke="#2EF2D0" />
          <path d="M210 260 L210 348" stroke="#2EF2D0" />
          <path d="M72 210 L160 210" stroke="#F0B54A" opacity="0.85" />
          <path d="M260 210 L348 210" stroke="#F0B54A" opacity="0.85" />
          <path d="M118 118 L178 178" stroke="#2EF2D0" opacity="0.75" />
          <path d="M242 242 L302 302" stroke="#2EF2D0" opacity="0.75" />
          <path d="M302 118 L242 178" stroke="#F0B54A" opacity="0.7" />
          <path d="M178 242 L118 302" stroke="#F0B54A" opacity="0.7" />
        </g>
        <polygon
          points={twoSquareStarPolygon(cx, cy, 115)}
          fill="#05090B"
          stroke="#2EF2D0"
          strokeWidth="1.5"
        />
        <polygon
          points={twoSquareStarPolygon(cx, cy, 72)}
          fill="#2EF2D0"
          fillOpacity="0.18"
          stroke="#2EF2D0"
          strokeWidth="1"
        />
        <polygon
          points={twoSquareStarPolygon(cx, cy, 42)}
          fill="#2EF2D0"
          fillOpacity="0.35"
          stroke="#2EF2D0"
        />
        <polygon
          points={twoSquareStarPolygon(cx, cy, 16)}
          fill="#05090B"
        />
        <circle cx={cx} cy={cy} r="5" fill="#2EF2D0" />
      </g>
    </svg>
  )
}