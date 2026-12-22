import { cookies } from 'next/headers'
import Link from 'next/link'
import { SiteNav } from '@/components/layout/site-nav'
import { MuqarnasMobileMenu } from '@/components/layout/muqarnas-mobile-menu'
import { HeaderThemeToggle } from '@/components/layout/header-theme-toggle'
import { ArticleHeaderBack } from '@/components/layout/article-header-back'
import { NAV_SHELL_PROMPT } from '@/lib/constants'
import { cn } from '@/lib/utils'

export async function SiteHeader() {
  const cookieStore = await cookies()
  const langCookie = cookieStore.get('html-lang')?.value
  const lang: 'en' | 'tr' = langCookie === 'tr' ? 'tr' : 'en'

  return (
    <header className="relative border-b border-grid bg-background/90">
      <div className="terminal-wrap flex items-center justify-between gap-2 py-3 sm:py-4">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2 md:gap-3">
          <ArticleHeaderBack />
          <Link
            href="/"
            className={cn(
              'min-w-0 shrink font-mono text-xs leading-tight tracking-tight text-neon sm:text-sm md:text-base md:tracking-normal',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-background'
            )}
          >
            {NAV_SHELL_PROMPT}
          </Link>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <SiteNav lang={lang} />
          <HeaderThemeToggle />
          <MuqarnasMobileMenu lang={lang} />
        </div>
      </div>
    </header>
  )
}