'use client'

import { useState, useMemo } from 'react'
import { PostLogRow } from '@/components/blog/post-log-row'
import { BlogStarCard } from '@/components/blog/blog-star-card'
import { SearchBar } from '@/components/blog/search-bar'
import { LocaleFilter } from '@/components/blog/locale-filter'
import { Pagination } from '@/components/blog/pagination'
import { getBlogUi } from '@/lib/blog-ui'
import type { BlogPost } from '@/lib/mdx'

type BlogListClientProps = {
  allPosts: BlogPost[]
  serverPosts: BlogPost[]
  currentPage: number
  totalPages: number
  postsPerPage?: number
}

const DEFAULT_POSTS_PER_PAGE = 9

export function BlogListClient({
  allPosts,
  serverPosts,
  currentPage,
  totalPages,
  postsPerPage = DEFAULT_POSTS_PER_PAGE,
}: BlogListClientProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [localeFilter, setLocaleFilter] = useState<'all' | 'en' | 'tr'>('all')
  const [filterPage, setFilterPage] = useState(1)

  const isFiltering = searchQuery.trim().length > 0 || localeFilter !== 'all'

  const filteredPosts = useMemo(() => {
    if (!isFiltering) return serverPosts

    let filtered = allPosts

    if (localeFilter !== 'all') {
      filtered = filtered.filter((post) => post.locale === localeFilter)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (post) =>
          post.title.toLowerCase().includes(query) ||
          post.description.toLowerCase().includes(query) ||
          post.tags.some((tag) => tag.toLowerCase().includes(query))
      )
    }

    return filtered
  }, [allPosts, serverPosts, searchQuery, localeFilter, isFiltering])

  const filterTotalPages = Math.ceil(filteredPosts.length / postsPerPage) || 1
  const filterStart = (filterPage - 1) * postsPerPage
  const posts = isFiltering
    ? filteredPosts.slice(filterStart, filterStart + postsPerPage)
    : serverPosts

  const ui = getBlogUi('en')

  return (
    <>
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <SearchBar
          value={searchQuery}
          onChange={(value) => {
            setSearchQuery(value)
            setFilterPage(1)
          }}
        />
        <LocaleFilter
          value={localeFilter}
          onChange={(value) => {
            setLocaleFilter(value)
            setFilterPage(1)
          }}
        />
      </div>

      {posts.length > 0 ? (
        isFiltering ? (
          <div>
            {posts.map((post) => (
              <PostLogRow key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogStarCard key={post.slug} post={post} />
            ))}
          </div>
        )
      ) : (
        <div className="py-12 text-center">
          <p className="text-foreground/60">
            {isFiltering ? ui.noFilterMatch : ui.noPosts}
          </p>
        </div>
      )}

      {isFiltering && posts.length > 0 && filterTotalPages > 1 && (
        <Pagination
          currentPage={filterPage}
          totalPages={filterTotalPages}
          onPageChange={setFilterPage}
        />
      )}
    </>
  )
}