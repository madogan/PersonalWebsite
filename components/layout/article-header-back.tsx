'use client'

import { usePathname, useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'

const ARTICLE_PATH = /^\/blog\/([^/]+)$/

/** Compact back affordance in the header — never overlays article text. */
export function ArticleHeaderBack() {
  const pathname = usePathname()
  const router = useRouter()
  const match = pathname.match(ARTICLE_PATH)
  if (!match) return null

  const label =
    typeof document !== 'undefined' && document.documentElement.lang === 'tr'
      ? '← blog'
      : '← blog'

  return (
    <button
      type="button"
      onClick={() => {
        let useHistory = false
        let returnTo = '/blog'
        try {
          useHistory = sessionStorage.getItem('blog-vt-use-history') === '1'
          returnTo = sessionStorage.getItem('blog-vt-return') ?? '/blog'
        } catch {
          /* ignore */
        }
        if (useHistory && window.history.length > 1) {
          router.back()
          return
        }
        router.push(returnTo)
      }}
      className={cn(
        'article-header-back inline-flex items-center gap-1.5 rounded-sm border border-grid bg-panel/90 px-2.5 py-1.5',
        'font-mono text-meta text-muted transition-colors hover:border-neon/50 hover:text-neon',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-background'
      )}
      aria-label={label}
      title={label}
    >
      <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}