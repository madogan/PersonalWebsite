import { notFound } from 'next/navigation'
import { getPostBySlug, getAllPosts } from '@/lib/mdx'
import { TagList } from '@/components/blog/tag-list'
import { ShareButton } from '@/components/blog/share-button'
import { LanguageSwitcher } from '@/components/blog/language-switcher'
import { RelatedPosts } from '@/components/blog/related-posts'
import { JsonLd } from '@/components/blog/json-ld'
import { BackButton } from '@/components/blog/back-button'
import { ArticlePortalFrame } from '@/components/blog/article-portal-frame'
import { Calendar, Clock } from 'lucide-react'
import { MDXContent } from '@/components/blog/mdx-content'
import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { siteConfig } from '@/lib/constants'
import { getBlogUi } from '@/lib/blog-ui'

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

  const url = `${siteConfig.url}/blog/${slug}`
  const ui = getBlogUi(post.locale)

  return (
    <>
      <JsonLd slug={slug} />
      <ArticlePortalFrame>
      <article
        className="blog-star-tile terminal-wrap pb-12 pt-4 md:pb-20 md:pt-6"
        style={{ viewTransitionName: `post-${slug}` } as CSSProperties}
      >
        <div className="mx-auto max-w-3xl">
          <BackButton slug={slug} label={ui.goBack} />
          <header className="mb-8 md:mb-12">
            <TagList tags={post.tags} className="mb-4" />

            <h1 className="mb-6 font-display text-3xl md:text-4xl lg:text-5xl">
              {post.title}
            </h1>

            <p className="mb-6 font-sans text-lg text-muted md:text-xl">
              {post.description}
            </p>

            <div className="mb-6 flex flex-wrap items-center gap-6 font-mono text-sm text-muted">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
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
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                <span>
                  {post.readingTime} {ui.minRead}
                </span>
              </div>
              <ShareButton url={url} title={post.title} />
              <LanguageSwitcher
                currentLocale={post.locale}
                alternateLocale={post.alternateLocale}
                alternateSlug={post.alternateSlug}
              />
            </div>

            <hr className="border-grid" />
          </header>

          <div className="prose-terminal terminal-panel">
            <MDXContent content={post.content} />
          </div>

          <RelatedPosts currentSlug={slug} />
        </div>
      </article>
      </ArticlePortalFrame>
    </>
  )
}