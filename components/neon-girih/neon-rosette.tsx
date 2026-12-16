'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  className?: string
}

function eightPointStarPolygon(
  cx: number,
  cy: number,
  outer: number,
  inner?: number
) {
  if (inner === undefined) {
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
  const pts: string[] = []
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? outer : inner
    const ang = -Math.PI / 2 + (i * Math.PI) / 8
    pts.push(`${cx + r * Math.cos(ang)},${cy + r * Math.sin(ang)}`)
  }
  return pts.join(' ')
}

/** Eight-point girih rosette — straight straps only (no hooked-arm / kûfî motifs). */
export function NeonRosette({ className }: Props) {
  const uid = useId().replace(/:/g, '')
  const glowId = `neon-glow-${uid}`
  const tileId = `girih-tile-${uid}`
  const cx = 210
  const cy = 210

  return (
    <svg
      viewBox="0 0 420 420"
      className={cn('neon-rosette h-auto w-full', className)}
      role="img"
      aria-label="Neon eight-point girih rosette"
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
          <polygon
            points={eightPointStarPolygon(14, 14, 8)}
            fill="none"
            stroke="#2EF2D0"
            strokeWidth="0.45"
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
        <polygon
          points={eightPointStarPolygon(cx, cy, 165, 118)}
          fill="none"
          stroke="#2EF2D0"
          strokeWidth="1.25"
          strokeLinejoin="round"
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
          points={eightPointStarPolygon(cx, cy, 115)}
          fill="#05090B"
          stroke="#2EF2D0"
          strokeWidth="1.5"
        />
        <polygon
          points={eightPointStarPolygon(cx, cy, 72)}
          fill="#2EF2D0"
          fillOpacity="0.18"
          stroke="#2EF2D0"
          strokeWidth="1"
        />
        <polygon
          points={eightPointStarPolygon(cx, cy, 42)}
          fill="#2EF2D0"
          fillOpacity="0.35"
          stroke="#2EF2D0"
        />
        <polygon
          points={eightPointStarPolygon(cx, cy, 16)}
          fill="#05090B"
        />
        <circle cx={cx} cy={cy} r="5" fill="#2EF2D0" />
      </g>
    </svg>
  )
}