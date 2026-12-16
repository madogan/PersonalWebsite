export type NavItem = {
  href: string
  labelEn: string
  labelTr: string
}

export const navItems: NavItem[] = [
  { href: '/', labelEn: 'Home', labelTr: 'Ana sayfa' },
  { href: '/blog', labelEn: 'Blog', labelTr: 'Blog' },
  { href: '/#about', labelEn: 'About', labelTr: 'Hakkımda' },
  { href: '/#experience', labelEn: 'Resume', labelTr: 'Özgeçmiş' },
  { href: '/#contact', labelEn: 'Contact', labelTr: 'İletişim' },
]

export function getNavLabel(item: NavItem, lang: 'en' | 'tr') {
  return lang === 'tr' ? item.labelTr : item.labelEn
}
