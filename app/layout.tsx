import type { Metadata } from 'next'
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import { cookies, headers } from 'next/headers'
import Script from 'next/script'
import { ThemeProvider, THEME_STORAGE_KEY } from '@/components/providers/theme-provider'
import { Footer } from '@/components/layout/footer'
import { PageTransition } from '@/components/transitions/page-transition'
import { FractalCursorLayer } from '@/components/fractal/fractal-cursor-layer'
import { BlogExpandOverlay } from '@/components/blog/blog-expand-overlay'
import { BlogTransitionCoordinator } from '@/components/blog/blog-transition-coordinator'
import { siteConfig } from '@/lib/constants'
import { HtmlLangSync } from '@/components/html-lang-sync'
import { NeonSiteShell } from '@/components/neon-girih/site-shell'
import './globals.css'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-display',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-mono',
  display: 'swap',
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
    <html lang={lang} className="dark" suppressHydrationWarning>
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrains.variable} antialiased`}
        suppressHydrationWarning
      >
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{var k=${JSON.stringify(THEME_STORAGE_KEY)};var t=localStorage.getItem(k);var r=document.documentElement;if(t==='light'){r.classList.remove('dark');}else{r.classList.add('dark');}}catch(e){}})();`}
        </Script>
        <ThemeProvider>
          <HtmlLangSync />
          <div className="relative flex min-h-screen flex-col">
            <FractalCursorLayer />
            <BlogExpandOverlay />
            <BlogTransitionCoordinator />
            <NeonSiteShell>
              <main className="relative z-10 flex-1">
                <PageTransition>{children}</PageTransition>
              </main>
            </NeonSiteShell>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}