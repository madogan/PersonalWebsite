import { notFound } from 'next/navigation'
import {
  getBlogPostsForArchive,
  getBlogPagination,
  getBlogStaticPageParams,
  getPostsForPage,
} from '@/lib/blog-pagination'
import { BlogListClient } from '@/components/blog/blog-list-client'
import { BlogPaginationNav } from '@/components/blog/blog-pagination-nav'
import { BackButton } from '@/components/blog/back-button'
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
    <>
      <BackButton />
      <div className="container mx-auto px-4 py-12 sm:px-6 md:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h1 className="mb-4 font-display text-4xl font-bold md:text-5xl">
              Blog
            </h1>
            <p className="mx-auto max-w-2xl font-sans text-lg text-foreground/80">
              Page {page} of {totalPages}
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