'use client'

import { useId } from 'react'
import {
  seljukStarInterlacePathD,
  seljukStarOctagonPathD,
} from '@/lib/fractal-flow/seljuk-star'

/** Subtle girih star field + grid (concept HUD); no hooked-arm motifs. */
export function GirihHeroBackdrop() {
  const uid = useId().replace(/:/g, '')
  const patternId = `girih-hero-${uid}`
  const maskId = `girih-mask-${uid}`
  const cx = 44
  const cy = 44
  const R = 30.8

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="girih-hero-grid absolute inset-0" />
      <svg
        className="girih-hero-stars absolute inset-0 h-full w-full"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id={patternId}
            width="88"
            height="88"
            patternUnits="userSpaceOnUse"
          >
            <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.65">
              <path
                d={seljukStarInterlacePathD(cx, cy, R, -Math.PI / 2)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={seljukStarOctagonPathD(cx, cy, R, -Math.PI / 2)}
                strokeWidth="0.85"
                opacity="0.5"
              />
            </g>
          </pattern>
          <linearGradient id={maskId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0.25" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id={`${maskId}-apply`}>
            <rect width="100%" height="100%" fill={`url(#${maskId})`} />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={`url(#${patternId})`}
          mask={`url(#${maskId}-apply)`}
          className="text-neon"
        />
      </svg>
    </div>
  )
}