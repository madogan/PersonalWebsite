import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { cookies, headers } from 'next/headers'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { Footer } from '@/components/layout/footer'
import { BottomNavigation } from '@/components/home/bottom-navigation'
import { ThemeTogglePlacement } from '@/components/ui/theme-toggle-placement'
import { PageTransition } from '@/components/transitions/page-transition'
import { siteConfig } from '@/lib/constants'
import { HtmlLangSync } from '@/components/html-lang-sync'
import './globals.css'

const solitreo = localFont({
  src: [
    {
      path: '../fonts/Solitreo/Solitreo-Regular.ttf',
      weight: '400',
      style: 'normal',
    },
  ],
  variable: '--font-solitreo',
  display: 'swap',
  preload: true,
})

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.author}`,
  },
  description: siteConfig.description,
  keywords: [
    'Site Reliability Engineering',
    'SRE',
    'observability',
    'reliability',
    'blog',
  ],
  authors: [{ name: siteConfig.author, url: siteConfig.url }],
  creator: siteConfig.author,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/icon.png', sizes: '192x192' },
    ],
    apple: [{ url: '/icon.png', sizes: '180x180' }],
    shortcut: '/favicon.ico',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    siteName: siteConfig.author,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  alternates: {
    canonical: siteConfig.url,
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const headersList = await headers()
  const cookieStore = await cookies()
  const langHeader = headersList.get('x-html-lang')
  const langCookie = cookieStore.get('html-lang')?.value
  const lang =
    langHeader === 'tr' || langCookie === 'tr' ? 'tr' : 'en'

  return (
    <html lang={lang} suppressHydrationWarning>
      <body
        className={`${solitreo.variable} paper-texture font-sans antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <HtmlLangSync />
          <div className="relative flex min-h-screen flex-col" suppressHydrationWarning>
            <ThemeTogglePlacement />
            <main className="flex-1">
              <PageTransition>{children}</PageTransition>
            </main>
            <Footer />
            <BottomNavigation />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}