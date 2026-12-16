import { getAllPosts, type BlogPost } from '@/lib/mdx'

export const BLOG_POSTS_PER_PAGE = 9

export function getBlogPostsForArchive(): BlogPost[] {
  return getAllPosts()
}

export function getBlogPagination(totalPosts: number, page: number) {
  const totalPages = Math.max(1, Math.ceil(totalPosts / BLOG_POSTS_PER_PAGE))
  const safePage = Math.min(Math.max(1, page), totalPages)
  return { page: safePage, totalPages, postsPerPage: BLOG_POSTS_PER_PAGE }
}

export function getPostsForPage(page: number): {
  posts: BlogPost[]
  page: number
  totalPages: number
} {
  const all = getBlogPostsForArchive()
  const { page: safePage, totalPages } = getBlogPagination(all.length, page)
  const start = (safePage - 1) * BLOG_POSTS_PER_PAGE
  const posts = all.slice(start, start + BLOG_POSTS_PER_PAGE)
  return { posts, page: safePage, totalPages }
}

export function getBlogStaticPageParams(): { page: string }[] {
  const total = getBlogPostsForArchive().length
  const { totalPages } = getBlogPagination(total, 1)
  const params: { page: string }[] = []
  for (let p = 2; p <= totalPages; p++) {
    params.push({ page: String(p) })
  }
  return params
}

export function blogPageHref(page: number): string {
  return page <= 1 ? '/blog' : `/blog/page/${page}`
}