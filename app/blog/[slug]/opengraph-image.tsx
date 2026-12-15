import { ImageResponse } from 'next/og'
import { getPostBySlug } from '@/lib/mdx'
import { siteConfig } from '@/lib/constants'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const { getAllPosts } = await import('@/lib/mdx')
  return getAllPosts().map((post) => ({ slug: post.slug }))
}

export default async function PostOpenGraphImage({ params }: Props) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  const title = post?.title ?? 'Blog post'
  const description = post?.description ?? ''

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          background: '#f8f6f1',
          color: '#1a1a1a',
        }}
      >
        <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.15 }}>{title}</div>
        {description ? (
          <div style={{ fontSize: 26, opacity: 0.75, lineHeight: 1.35 }}>{description}</div>
        ) : null}
        <div style={{ fontSize: 24, opacity: 0.65 }}>{siteConfig.author}</div>
      </div>
    ),
    { ...size }
  )
}