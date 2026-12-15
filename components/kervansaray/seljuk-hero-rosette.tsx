'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  className?: string
}

/** Points for a classic 8-point star: two axis-aligned + rotated squares. */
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

/**
 * Hero ornament: Seljuk eight-pointed girih rosette (no hooked-cross / meander motifs).
 * Palette: sandstone fill, terracotta + turquoise strokes.
 */
export function SeljukHeroRosette({ className }: Props) {
  const uid = useId().replace(/:/g, '')
  const tileId = `star-tile-${uid}`

  const cx = 210
  const cy = 210

  return (
    <svg
      viewBox="0 0 420 420"
      className={cn('h-auto w-full max-w-[420px]', className)}
      role="img"
      aria-label="Seljuk eight-pointed star rosette"
    >
      <defs>
        <pattern
          id={tileId}
          width="36"
          height="36"
          patternUnits="userSpaceOnUse"
        >
          <polygon
            points={eightPointStarPolygon(18, 18, 10)}
            fill="none"
            stroke="#B4532A"
            strokeWidth="0.6"
            opacity="0.35"
          />
          <polygon
            points={eightPointStarPolygon(18, 18, 4)}
            fill="#1C7F86"
            opacity="0.12"
          />
        </pattern>
      </defs>

      <rect
        x="8"
        y="8"
        width="404"
        height="404"
        className="fill-sand"
        stroke="#D8C6A6"
        strokeWidth="1"
      />
      <rect x="16" y="16" width="388" height="388" fill={`url(#${tileId})`} />

      {/* Outer rosette ring */}
      <circle
        cx={cx}
        cy={cy}
        r="168"
        fill="none"
        stroke="#B4532A"
        strokeWidth="1.25"
        opacity="0.55"
      />
      <polygon
        points={eightPointStarPolygon(cx, cy, 165, 118)}
        fill="none"
        stroke="#B4532A"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Interlaced girih straps (straight segments only — no hooked arms) */}
      <g fill="none" strokeLinecap="square" strokeWidth="10" opacity="0.92">
        <path d="M210 72 L210 160" stroke="#2A9AA0" />
        <path d="M210 260 L210 348" stroke="#2A9AA0" />
        <path d="M72 210 L160 210" stroke="#B4532A" />
        <path d="M260 210 L348 210" stroke="#B4532A" />
        <path d="M118 118 L178 178" stroke="#2A9AA0" />
        <path d="M242 242 L302 302" stroke="#2A9AA0" />
        <path d="M302 118 L242 178" stroke="#B4532A" />
        <path d="M178 242 L118 302" stroke="#B4532A" />
      </g>

      {/* Inner woven octagram */}
      <polygon
        points={eightPointStarPolygon(cx, cy, 115)}
        className="fill-background stroke-foreground"
        strokeWidth="1"
      />
      <polygon
        points={eightPointStarPolygon(cx, cy, 115)}
        fill="none"
        stroke="#1C7F86"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points={eightPointStarPolygon(cx, cy, 72)}
        fill="#1C7F86"
        fillOpacity="0.22"
        stroke="#1C7F86"
        strokeWidth="1.25"
      />
      <polygon
        points={eightPointStarPolygon(cx, cy, 48)}
        fill="#B4532A"
        fillOpacity="0.85"
        stroke="#B4532A"
        strokeWidth="1"
      />
      <polygon
        points={eightPointStarPolygon(cx, cy, 18)}
        className="fill-background"
      />
      <circle cx={cx} cy={cy} r="6" fill="#1C7F86" />
    </svg>
  )
}