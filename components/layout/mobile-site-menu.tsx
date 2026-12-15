'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { navItems, getNavLabel } from '@/lib/nav'
import { cn } from '@/lib/utils'

export function MobileSiteMenu({ lang }: { lang: 'en' | 'tr' }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'text-[15px] font-semibold text-foreground',
          'rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise focus-visible:ring-offset-2 focus-visible:ring-offset-background'
        )}
        aria-expanded={open}
        aria-controls="mobile-site-nav"
      >
        {lang === 'tr' ? 'Menü ☰' : 'Menu ☰'}
      </button>
      {open ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-foreground/20"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <nav
            id="mobile-site-nav"
            className="fixed right-0 top-0 z-50 flex h-full w-64 flex-col gap-1 border-l border-border bg-background p-6 pt-20 shadow-lg"
          >
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== '/' &&
                  pathname.startsWith(item.href.split('#')[0] || '/'))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'rounded-kervan-sm px-3 py-2.5 text-base font-medium',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise',
                    active
                      ? 'bg-sand/60 text-foreground'
                      : 'text-muted hover:text-foreground'
                  )}
                >
                  {getNavLabel(item, lang)}
                </Link>
              )
            })}
          </nav>
        </>
      ) : null}
    </div>
  )
}