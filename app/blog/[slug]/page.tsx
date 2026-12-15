import { notFound } from 'next/navigation'
import { getPostBySlug, getAllPosts } from '@/lib/mdx'
import { LanguageSwitcher } from '@/components/blog/language-switcher'
import { RelatedPosts } from '@/components/blog/related-posts'
import { JsonLd } from '@/components/blog/json-ld'
import { KervansarayTextLink } from '@/components/kervansaray/text-link'
import { MDXContent } from '@/components/blog/mdx-content'
import { cn } from '@/lib/utils'
import type { Metadata } from 'next'
import { siteConfig } from '@/lib/constants'
import { getBlogUi } from '@/lib/blog-ui'
import { getSiteLang } from '@/lib/site-lang'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const posts = getAllPosts()
  return posts.map((post) => ({
    slug: post.slug,
  }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    return {
      title: 'Post Not Found',
    }
  }

  const url = `${siteConfig.url}/blog/${slug}`
  const ogLocale = post.locale === 'tr' ? 'tr_TR' : 'en_US'

  const alternates: Metadata['alternates'] = {
    canonical: url,
  }
  if (post.alternateLocale && post.alternateSlug) {
    alternates.languages = {
      [post.locale]: url,
      [post.alternateLocale]: `${siteConfig.url}/blog/${post.alternateSlug}`,
    }
  }

  return {
    title: post.title,
    description: post.description,
    alternates,
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      siteName: siteConfig.author,
      type: 'article',
      locale: ogLocale,
      publishedTime: post.date,
      tags: post.tags,
    },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const ui = getBlogUi(post.locale)
  const siteLang = await getSiteLang()
  const backLabel = siteLang === 'tr' ? "Blog'a dön" : 'Back to blog'

  return (
    <>
      <JsonLd slug={slug} />
      <div className="kervan-wrap py-10 md:py-14">
        <KervansarayTextLink href="/blog" className="text-sm">
          ← {backLabel}
        </KervansarayTextLink>

        <article className="mt-8 grid gap-10 border border-border bg-article-bg p-7 md:grid-cols-[200px_1fr] md:gap-14 md:p-14">
          <aside className="text-sm text-muted">
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString(
                post.locale === 'tr' ? 'tr-TR' : 'en-US',
                {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                }
              )}
            </time>
            <p className="mt-2">
              {post.readingTime} {ui.minRead}
            </p>
            <b className="mt-4 block font-semibold text-foreground">
              {post.locale === 'tr' ? 'Etiketler' : 'Tags'}
            </b>
            <p className="mt-1">{post.tags.join(' · ')}</p>
            {post.alternateLocale && post.alternateSlug ? (
              <>
                <b className="mt-4 block font-semibold text-foreground">
                  {post.locale === 'tr' ? 'Dil' : 'Language'}
                </b>
                <LanguageSwitcher
                  currentLocale={post.locale}
                  alternateLocale={post.alternateLocale}
                  alternateSlug={post.alternateSlug}
                />
              </>
            ) : null}
          </aside>

          <div className="min-w-0 max-w-[66ch]">
            <h1 className="mb-6 font-serif text-[clamp(1.75rem,4vw,2.375rem)] leading-[1.12] tracking-[-0.02em]">
              {post.title}
            </h1>
            <div
              className={cn(
                'prose-kervansaray',
                'prose-headings:font-serif prose-headings:text-foreground',
                'prose-a:text-terracotta prose-a:no-underline hover:prose-a:underline',
                'prose-strong:text-foreground'
              )}
            >
              <MDXContent content={post.content} />
            </div>
          </div>
        </article>

        <RelatedPosts currentSlug={slug} />
      </div>
    </>
  )
}