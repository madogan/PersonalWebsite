'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { TagList } from '@/components/blog/tag-list'
import { SearchBar } from '@/components/blog/search-bar'
import { LocaleFilter } from '@/components/blog/locale-filter'
import { Pagination } from '@/components/blog/pagination'
import { Calendar, Clock, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
          {posts.map((post, index) => {
            const strings = getBlogUi(post.locale)
            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className={cn(
                  'loose-leaf-card paper-texture group p-6 md:p-8',
                  'transition-all duration-300',
                  'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2',
                  'animate-slide-up'
                )}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="relative space-y-4">
                  <div className="absolute right-0 top-0">
                    <span
                      className={cn(
                        'rounded-md px-2 py-1 text-xs font-medium',
                        'bg-foreground/10 text-foreground/60',
                        'border border-notebook-divider'
                      )}
                    >
                      {post.locale.toUpperCase()}
                    </span>
                  </div>

                  <TagList tags={post.tags.slice(0, 2)} />

                  <h2 className="text-xl font-bold text-foreground transition-colors duration-200 group-hover:text-accent md:text-2xl">
                    {post.title}
                  </h2>

                  <p className="line-clamp-3 text-foreground/70">
                    {post.description}
                  </p>

                  <div className="flex items-center gap-4 pt-2 text-sm text-foreground/60">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" />
                      <time dateTime={post.date}>
                        {new Date(post.date).toLocaleDateString(
                          post.locale === 'tr' ? 'tr-TR' : 'en-US',
                          {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          }
                        )}
                      </time>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      <span>
                        {post.readingTime} {strings.minRead}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 text-sm font-medium text-accent">
                    {strings.readMore}
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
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