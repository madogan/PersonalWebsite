import { getSiteConfig } from '@/lib/site'

export const VERSION = '0.18.6'

/** Terminal-style navbar brand prompt (shown site-wide). */
export const NAV_SHELL_PROMPT = 'muhammedalidogan:~$'

export const siteConfig = getSiteConfig()

export const navItems = [
  { href: '/', label: 'Home' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const