import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getHtmlLangForPath } from '@/lib/turkish-post-slugs'

export function middleware(request: NextRequest) {
  const lang = getHtmlLangForPath(request.nextUrl.pathname)
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-html-lang', lang)

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
  response.cookies.set('html-lang', lang, {
    path: '/',
    sameSite: 'lax',
    maxAge: 60,
  })
  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}