import { getSiteConfig } from '@/lib/site'

export const VERSION = '0.16.3'

export const siteConfig = getSiteConfig()

export const navItems = [
  { href: '/', label: 'Home' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const