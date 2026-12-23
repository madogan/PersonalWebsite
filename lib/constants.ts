import { getSiteConfig } from '@/lib/site'

export const VERSION = '0.18.17'

/** Static Neon Girih CV PDF (served from /public). */
export const CV_PDF_HREF = '/resume.pdf'
export const CV_PDF_DOWNLOAD_FILENAME = 'Muhammed-Ali-Dogan-CV-2026.pdf'

/** Terminal-style navbar brand prompt (shown site-wide). */
export const NAV_SHELL_PROMPT = 'muhammedalidogan:~$'

export const siteConfig = getSiteConfig()

export const navItems = [
  { href: '/', label: 'Home' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const