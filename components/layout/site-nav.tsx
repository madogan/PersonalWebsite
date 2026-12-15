'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { navItems, getNavLabel, type NavItem } from '@/lib/nav'
import { cn } from '@/lib/utils'

function isNavActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  const base = href.split('#')[0]
  if (!base || base === '/') return false
  return pathname === base || pathname.startsWith(`${base}/`)
}

export function SiteNav({ lang }: { lang: 'en' | 'tr' }) {
  const pathname = usePathname()

  return (
    <nav className="hidden items-center gap-7 text-[15px] text-muted md:flex">
      {navItems.map((item: NavItem) => {
        const active = isNavActive(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'pb-0.5 transition-colors duration-200 hover:text-foreground',
              'rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise focus-visible:ring-offset-2 focus-visible:ring-offset-background',
              active
                ? 'border-b-2 border-terracotta text-foreground'
                : 'border-b-2 border-transparent'
            )}
          >
            {getNavLabel(item, lang)}
          </Link>
        )
      })}
    </nav>
  )
}