import { ImageResponse } from 'next/og'
import { siteConfig } from '@/lib/constants'

export const alt = `Blog — ${siteConfig.author}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function BlogOpenGraphImage() {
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
        <div style={{ fontSize: 48, fontWeight: 700, marginBottom: 16 }}>Blog</div>
        <div style={{ fontSize: 28, opacity: 0.85 }}>{siteConfig.author}</div>
        <div style={{ fontSize: 22, marginTop: 20, opacity: 0.7 }}>
          Reliability, observability, performance, and AI
        </div>
      </div>
    ),
    { ...size }
  )
}