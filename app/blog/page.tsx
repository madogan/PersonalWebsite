import { getBlogPostsForArchive, getPostsForPage } from '@/lib/blog-pagination'
import { BlogListClient } from '@/components/blog/blog-list-client'
import { BlogPaginationNav } from '@/components/blog/blog-pagination-nav'
import { BackButton } from '@/components/blog/back-button'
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
    <>
      <BackButton />
      <div className="container mx-auto px-4 py-12 sm:px-6 md:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h1 className="mb-4 font-serif text-4xl font-bold md:text-5xl">
              Blog
            </h1>
            <p className="mx-auto max-w-2xl font-sans text-lg text-foreground/80">
              Thoughts and insights about reliability, performance,
              observability and AI.
            </p>
            <div className="pencil-divider mx-auto mt-6 max-w-md" />
          </div>

          <BlogListClient
            allPosts={allPosts}
            serverPosts={posts}
            currentPage={page}
            totalPages={totalPages}
          />
          <BlogPaginationNav currentPage={page} totalPages={totalPages} />
        </div>
      </div>
    </>
  )
}