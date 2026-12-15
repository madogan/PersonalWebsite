import type { MetadataRoute } from 'next'
import { siteConfig } from '@/lib/constants'
import { getAllPosts } from '@/lib/mdx'
import { blogPageHref, getBlogPagination } from '@/lib/blog-pagination'

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts()
  const { totalPages } = getBlogPagination(posts.length, 1)

  const entries: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteConfig.url}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
  ]

  for (let page = 2; page <= totalPages; page++) {
    entries.push({
      url: `${siteConfig.url}${blogPageHref(page)}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    })
  }

  for (const post of posts) {
    entries.push({
      url: `${siteConfig.url}/blog/${post.slug}`,
      lastModified: post.date ? new Date(post.date) : new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    })
  }

  return entries
}