import { ImageResponse } from 'next/og'
import { siteConfig } from '@/lib/constants'

export const alt = siteConfig.name
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: 80,
          background: '#f8f6f1',
          color: '#1a1a1a',
        }}
      >
        <div style={{ fontSize: 56, fontWeight: 700, marginBottom: 24 }}>
          {siteConfig.author}
        </div>
        <div style={{ fontSize: 32, opacity: 0.85 }}>{siteConfig.title}</div>
        <div style={{ fontSize: 24, marginTop: 16, opacity: 0.7 }}>
          {siteConfig.tagline}
        </div>
      </div>
    ),
    { ...size }
  )
}