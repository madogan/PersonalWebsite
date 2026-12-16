import { getPostBySlug } from '@/lib/mdx'
import { siteConfig } from '@/lib/constants'

type JsonLdProps = {
  slug: string
}

export function JsonLd({ slug }: JsonLdProps) {
  const post = getPostBySlug(slug)
  if (!post) return null

  const url = `${siteConfig.url}/blog/${slug}`
  const imageUrl = `${siteConfig.url}/blog/${slug}/opengraph-image`

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: imageUrl,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: post.locale === 'tr' ? 'tr-TR' : 'en-US',
    author: {
      '@type': 'Person',
      name: siteConfig.author,
      url: siteConfig.url,
    },
    publisher: {
      '@type': 'Person',
      name: siteConfig.author,
      url: siteConfig.url,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    keywords: post.tags.join(', '),
  }

  if (post.alternateLocale && post.alternateSlug) {
    jsonLd.translationOfWork = {
      '@type': 'BlogPosting',
      '@id': `${siteConfig.url}/blog/${post.alternateSlug}`,
      inLanguage: post.alternateLocale === 'tr' ? 'tr-TR' : 'en-US',
    }
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}