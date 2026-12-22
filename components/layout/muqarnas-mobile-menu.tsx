'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { navItems, getNavLabel } from '@/lib/nav'
import { usePrefersReducedMotion } from '@/hooks/use-prefers-reduced-motion'
import { headerIconButtonClassName } from '@/lib/header-icon-button'
import { cn } from '@/lib/utils'
import Image from 'next/image'

type MuqarnasMobileMenuProps = {
  lang: 'en' | 'tr'
}

export function MuqarnasMobileMenu({ lang }: MuqarnasMobileMenuProps) {
  const [open, setOpen] = useState(false)
  const [tier, setTier] = useState(0)
  const pathname = usePathname()
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (!open || reducedMotion) {
      setTier(open ? navItems.length : 0)
      return
    }
    setTier(0)
    const steps = navItems.map((_, i) => window.setTimeout(() => setTier(i + 1), 80 * (i + 1)))
    return () => steps.forEach(clearTimeout)
  }, [open, reducedMotion])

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
          className="muqarnas-menu absolute right-0 top-full z-50 mt-2 w-[min(92vw,280px)] overflow-hidden border border-grid bg-panel shadow-lg"
          aria-label="Mobile"
        >
          <div className="relative h-24 w-full opacity-30">
            <Image src="/motifs/M5-a.static.svg" alt="" fill className="object-cover" />
          </div>
          <ul className="relative flex flex-col gap-1 px-3 pb-4 pt-2 font-mono text-sm">
            {navItems.map((item, i) => (
              <li
                key={item.href}
                className={cn(
                  'muqarnas-tier overflow-hidden transition-all duration-300',
                  i < tier ? 'max-h-12 opacity-100' : 'max-h-0 opacity-0'
                )}
              >
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'block rounded-sm border border-grid/50 px-3 py-2 text-muted hover:border-neon/40 hover:text-neon',
                    (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)) &&
                      'border-neon/50 text-neon'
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