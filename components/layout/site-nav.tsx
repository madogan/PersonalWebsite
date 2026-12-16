'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { navItems, getNavLabel } from '@/lib/nav'
import { cn } from '@/lib/utils'

export function SiteNav({ lang }: { lang: 'en' | 'tr' }) {
  const pathname = usePathname()

  return (
    <nav className="hidden items-center gap-6 font-mono text-sm md:flex" aria-label="Main">
      {navItems.map((item) => {
        const active =
          item.href === '/'
            ? pathname === '/'
            : item.href.startsWith('/#')
              ? pathname === '/'
              : pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'text-muted transition-colors hover:text-neon',
              active && 'text-neon'
            )}
          >
            {getNavLabel(item, lang)}
          </Link>
        )
      })}
    </nav>
  )
}