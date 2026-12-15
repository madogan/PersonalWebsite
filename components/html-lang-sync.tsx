'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { getHtmlLangForPath } from '@/lib/turkish-post-slugs'

/** Ensures document lang matches Turkish blog posts when static HTML defaulted to en. */
export function HtmlLangSync() {
  const pathname = usePathname()

  useEffect(() => {
    document.documentElement.lang = getHtmlLangForPath(pathname)
  }, [pathname])

  return null
}