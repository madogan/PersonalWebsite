'use client'

import { useId } from 'react'

/** Subtle girih star field + grid (concept HUD); no hooked-arm motifs. */
export function GirihHeroBackdrop() {
  const uid = useId().replace(/:/g, '')
  const patternId = `girih-hero-${uid}`
  const maskId = `girih-mask-${uid}`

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
              <polygon points="44.00,13.20 50.48,28.35 65.78,22.22 59.65,37.52 74.80,44.00 59.65,50.48 65.78,65.78 50.48,59.65 44.00,74.80 37.52,59.65 22.22,65.78 28.35,50.48 13.20,44.00 28.35,37.52 22.22,22.22 37.52,28.35" />
              <polygon points="53.70,48.02 48.02,53.70 39.98,53.70 34.30,48.02 34.30,39.98 39.98,34.30 48.02,34.30 53.70,39.98" />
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