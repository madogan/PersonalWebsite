import { cookies } from 'next/headers'
import Link from 'next/link'
import { SiteNav } from '@/components/layout/site-nav'
import { MuqarnasMobileMenu } from '@/components/layout/muqarnas-mobile-menu'
import { HeaderThemeToggle } from '@/components/layout/header-theme-toggle'
import { ArticleHeaderBack } from '@/components/layout/article-header-back'
import { cn } from '@/lib/utils'

export async function SiteHeader() {
  const cookieStore = await cookies()
  const langCookie = cookieStore.get('html-lang')?.value
  const lang: 'en' | 'tr' = langCookie === 'tr' ? 'tr' : 'en'

  return (
    <header className="relative border-b border-grid bg-background/90">
      <div className="terminal-wrap flex items-center justify-between py-4">
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <ArticleHeaderBack />
          <Link
            href="/"
            className={cn(
              'truncate font-mono text-sm text-neon md:text-base',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-background'
            )}
          >
            mad@selcuk:~$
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