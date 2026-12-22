'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { navItems, getNavLabel } from '@/lib/nav'
import { headerIconButtonClassName } from '@/lib/header-icon-button'
import { cn } from '@/lib/utils'

export function MobileSiteMenu({ lang }: { lang: 'en' | 'tr' }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <div className="relative flex shrink-0 md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(headerIconButtonClassName, 'text-neon')}
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open ? (
        <nav
          className="absolute right-0 top-full z-50 mt-2 min-w-[200px] border border-grid bg-panel p-4 font-mono text-sm shadow-lg"
          aria-label="Mobile"
        >
          <ul className="flex flex-col gap-3">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'block py-1 text-muted hover:text-neon',
                    (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)) &&
                      'text-neon'
                  )}
                >
                  {getNavLabel(item, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </div>
  )
}
