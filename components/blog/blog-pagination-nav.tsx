import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { blogPageHref } from '@/lib/blog-pagination'

type BlogPaginationNavProps = {
  currentPage: number
  totalPages: number
}

export function BlogPaginationNav({
  currentPage,
  totalPages,
}: BlogPaginationNavProps) {
  if (totalPages <= 1) return null

  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      pages.push(1)
      if (currentPage > 3) {
        pages.push('...')
      }
      const start = Math.max(2, currentPage - 1)
      const end = Math.min(totalPages - 1, currentPage + 1)
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      if (currentPage < totalPages - 2) {
        pages.push('...')
      }
      pages.push(totalPages)
    }

    return pages
  }

  const pageNumbers = getPageNumbers()
  const prevHref = blogPageHref(currentPage - 1)
  const nextHref = blogPageHref(currentPage + 1)

  return (
    <nav
      className="mt-12 flex items-center justify-center gap-2"
      aria-label="Blog pagination"
    >
      {currentPage > 1 ? (
        <Link
          href={prevHref}
          className={cn(
            'notebook-panel rounded-lg px-4 py-2',
            'transition-all duration-200',
            'flex items-center gap-2',
            'hover:scale-[0.98] hover:border-accent/30 hover:bg-accent/10 active:scale-[0.96]',
            'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2',
            'shadow-paper-sm hover:shadow-paper-md',
            'text-foreground hover:text-accent'
          )}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </Link>
      ) : (
        <span
          className={cn(
            'notebook-panel rounded-lg px-4 py-2',
            'flex items-center gap-2 opacity-50',
            'text-foreground/40'
          )}
          aria-hidden
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </span>
      )}

      <div className="flex items-center gap-1">
        {pageNumbers.map((page, index) => {
          if (page === '...') {
            return (
              <span
                key={`ellipsis-${index}`}
                className="px-2 py-2 text-foreground/40"
              >
                ...
              </span>
            )
          }

          const pageNum = page as number
          const isActive = pageNum === currentPage
          const href = blogPageHref(pageNum)

          return (
            <Link
              key={pageNum}
              href={href}
              className={cn(
                'notebook-panel min-w-[2.5rem] rounded-lg px-4 py-2',
                'transition-all duration-200',
                'font-medium text-center',
                'hover:scale-[0.98] hover:border-accent/30 hover:bg-accent/10 active:scale-[0.96]',
                'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2',
                'shadow-paper-sm hover:shadow-paper-md',
                isActive
                  ? 'border-accent/40 bg-accent/20 text-accent shadow-paper-md'
                  : 'text-foreground hover:text-accent'
              )}
              aria-label={`Go to page ${pageNum}`}
              aria-current={isActive ? 'page' : undefined}
            >
              {pageNum}
            </Link>
          )
        })}
      </div>

      {currentPage < totalPages ? (
        <Link
          href={nextHref}
          className={cn(
            'notebook-panel rounded-lg px-4 py-2',
            'transition-all duration-200',
            'flex items-center gap-2',
            'hover:scale-[0.98] hover:border-accent/30 hover:bg-accent/10 active:scale-[0.96]',
            'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2',
            'shadow-paper-sm hover:shadow-paper-md',
            'text-foreground hover:text-accent'
          )}
          aria-label="Next page"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span
          className={cn(
            'notebook-panel rounded-lg px-4 py-2',
            'flex items-center gap-2 opacity-50',
            'text-foreground/40'
          )}
          aria-hidden
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  )
}