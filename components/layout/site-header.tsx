import { cookies } from 'next/headers'
import Link from 'next/link'
import { siteConfig } from '@/lib/constants'
import { SiteNav } from '@/components/layout/site-nav'
import { MobileSiteMenu } from '@/components/layout/mobile-site-menu'
import { cn } from '@/lib/utils'

export async function SiteHeader() {
  const cookieStore = await cookies()
  const langCookie = cookieStore.get('html-lang')?.value
  const lang: 'en' | 'tr' = langCookie === 'tr' ? 'tr' : 'en'

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-kervan items-center justify-between px-5 py-6 md:px-8">
        <Link
          href="/"
          className={cn(
            'font-serif text-2xl font-semibold tracking-tight text-foreground',
            'rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise focus-visible:ring-offset-2 focus-visible:ring-offset-background'
          )}
        >
          {siteConfig.author}
          <span className="text-terracotta">.</span>
        </Link>
        <SiteNav lang={lang} />
        <MobileSiteMenu lang={lang} />
      </div>
    </header>
  )
}