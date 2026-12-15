import { notFound } from 'next/navigation'
import {
  getBlogPostsForArchive,
  getBlogPagination,
  getBlogStaticPageParams,
  getPostsForPage,
} from '@/lib/blog-pagination'
import { BlogListClient } from '@/components/blog/blog-list-client'
import { BlogPaginationNav } from '@/components/blog/blog-pagination-nav'
import { siteConfig } from '@/lib/constants'
import type { Metadata } from 'next'

export const dynamic = 'force-static'

type Props = {
  params: Promise<{ page: string }>
}

export function generateStaticParams() {
  return getBlogStaticPageParams()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page: pageParam } = await params
  const pageNum = Number.parseInt(pageParam, 10)
  const allCount = getBlogPostsForArchive().length
  const { totalPages } = getBlogPagination(allCount, pageNum)

  if (!Number.isFinite(pageNum) || pageNum < 2 || pageNum > totalPages) {
    return { title: 'Blog' }
  }

  const canonical = `${siteConfig.url}/blog/page/${pageNum}`

  return {
    title: `Blog — Page ${pageNum}`,
    description: `Blog archive page ${pageNum}. Articles on SRE, observability, and AI by ${siteConfig.author}.`,
    alternates: { canonical },
  }
}

export default async function BlogArchivePage({ params }: Props) {
  const { page: pageParam } = await params
  const pageNum = Number.parseInt(pageParam, 10)
  const allPosts = getBlogPostsForArchive()
  const { totalPages } = getBlogPagination(allPosts.length, pageNum)

  if (!Number.isFinite(pageNum) || pageNum < 2 || pageNum > totalPages) {
    notFound()
  }

  const { posts, page } = getPostsForPage(pageNum)

  return (
    <div className="kervan-wrap py-12 md:py-16">
      <header className="mb-10 border-b border-border pb-8">
        <h1 className="font-serif text-[clamp(2.25rem,4vw,2.75rem)] tracking-[-0.02em]">
          Blog
        </h1>
        <p className="mt-3 text-lg text-muted">
          Page {page} of {totalPages}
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