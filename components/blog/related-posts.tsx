import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getAllPosts, getPostBySlug, prioritizePostsByLocale } from '@/lib/mdx'
import { TagList } from '@/components/blog/tag-list'
import { getBlogUi } from '@/lib/blog-ui'
import { cn } from '@/lib/utils'

type RelatedPostsProps = {
  currentSlug: string
  maxPosts?: number
}

export function RelatedPosts({
  currentSlug,
  maxPosts = 3,
}: RelatedPostsProps) {
  const currentPost = getPostBySlug(currentSlug)
  if (!currentPost) return null

  const preferredLocale = currentPost.locale
  const allPosts = getAllPosts()
  const ui = getBlogUi(currentPost.locale)

  const relatedPostsWithTags = allPosts
    .filter((post) => post.slug !== currentSlug)
    .map((post) => {
      const commonTags = post.tags.filter((tag) =>
        currentPost.tags.includes(tag)
      )
      return { post, commonTags: commonTags.length }
    })
    .filter(({ commonTags }) => commonTags > 0)
    .sort((a, b) => b.commonTags - a.commonTags)
    .map(({ post }) => post)

  const prioritizedRelated = prioritizePostsByLocale(
    relatedPostsWithTags,
    preferredLocale
  )

  let relatedPosts = prioritizedRelated.slice(0, maxPosts)

  if (relatedPosts.length < maxPosts) {
    const recentPosts = allPosts.filter(
      (post) =>
        post.slug !== currentSlug &&
        !relatedPosts.find((rp) => rp.slug === post.slug)
    )
    const prioritizedRecent = prioritizePostsByLocale(
      recentPosts,
      preferredLocale
    )
    relatedPosts.push(
      ...prioritizedRecent.slice(0, maxPosts - relatedPosts.length)
    )
  }

  if (relatedPosts.length === 0) {
    return null
  }

  return (
    <section className="mt-16 pt-12">
      <h2 className="mb-8 font-display text-2xl font-semibold md:text-3xl">
        {ui.relatedPosts}
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {relatedPosts.map((post, index) => {
          const strings = getBlogUi(post.locale)
          return (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className={cn(
                'loose-leaf-card paper-texture group p-6 md:p-8',
                'transition-all duration-300',
                'focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2',
                'animate-slide-up'
              )}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="space-y-3">
                <TagList tags={post.tags.slice(0, 2)} />
                <h3 className="font-display text-lg font-semibold text-foreground transition-colors duration-200 group-hover:text-accent">
                  {post.title}
                </h3>
                <p className="line-clamp-2 text-base text-foreground/70">
                  {post.description}
                </p>
                <div className="flex items-center gap-2 pt-2 text-base font-medium text-accent">
                  {strings.readMore}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}