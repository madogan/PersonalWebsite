import { getBlogPostsForArchive, getPostsForPage } from '@/lib/blog-pagination'
import { BlogListClient } from '@/components/blog/blog-list-client'
import { BlogPaginationNav } from '@/components/blog/blog-pagination-nav'
import { NeonSectionKick } from '@/components/neon-girih/section-kick'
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
    <div className="terminal-wrap py-12 md:py-16">
      <NeonSectionKick>blog</NeonSectionKick>
      <h1 className="mt-3 font-display text-3xl font-semibold text-display md:text-4xl">
        tail -f yazilar.log --all
      </h1>
      <p className="mt-4 max-w-2xl font-sans text-base text-muted md:text-[17px]">
        Thoughts on reliability, performance, observability, and AI systems
        engineering.
      </p>

      <div className="mt-10">
        <BlogListClient
          allPosts={allPosts}
          serverPosts={posts}
          currentPage={page}
          totalPages={totalPages}
        />
        <BlogPaginationNav currentPage={page} totalPages={totalPages} />
      </div>
    </div>
  )
}