import { getBlogPostsForArchive, getPostsForPage } from '@/lib/blog-pagination'
import { BlogListClient } from '@/components/blog/blog-list-client'
import { BlogPaginationNav } from '@/components/blog/blog-pagination-nav'
import { siteConfig } from '@/lib/constants'
import type { Metadata } from 'next'

export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Blog',
  description: `Articles by ${siteConfig.author} on site reliability, observability, performance, cloud infrastructure, and AI systems engineering.`,
  alternates: {
    canonical: `${siteConfig.url}/blog`,
  },
}

export default function BlogPage() {
  const { posts, page, totalPages } = getPostsForPage(1)
  const allPosts = getBlogPostsForArchive()

  return (
    <div className="kervan-wrap py-12 md:py-16">
      <header className="mb-10 border-b border-border pb-8">
        <h1 className="font-serif text-[clamp(2.25rem,4vw,2.75rem)] tracking-[-0.02em]">
          Blog
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          Thoughts and insights about reliability, performance, observability
          and AI.
        </p>
      </header>

      <BlogListClient
        allPosts={allPosts}
        serverPosts={posts}
        currentPage={page}
        totalPages={totalPages}
      />
      <BlogPaginationNav currentPage={page} totalPages={totalPages} />
    </div>
  )
}