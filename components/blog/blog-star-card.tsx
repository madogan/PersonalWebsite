import type { BlogPost } from '@/lib/mdx'
import { StarTransitionLink } from '@/components/blog/star-transition-link'
import { cn } from '@/lib/utils'

export function BlogStarCard({ post }: { post: BlogPost }) {
  const localeLabel = post.locale === 'tr' ? 'TR' : 'EN'

  return (
    <article className="relative">
      <StarTransitionLink
        href={`/blog/${post.slug}`}
        slug={post.slug}
        className="group h-full"
      >
        <div
          data-blog-slug={post.slug}
          className={cn(
            'blog-star-tile fractal-star-tile relative flex h-full min-h-[200px] flex-col justify-between',
            'rounded-sm border border-grid bg-panel p-4 transition-colors',
            'hover:border-neon/60'
          )}
        >
          <div className="text-meta text-muted">
            <time dateTime={post.date}>{post.date}</time>
            <span
              className={cn(
                'ml-2 rounded-sm px-1.5 py-0.5 text-meta font-semibold',
                post.locale === 'tr' ? 'bg-neon/15 text-neon' : 'bg-gold/15 text-gold'
              )}
            >
              {localeLabel}
            </span>
          </div>
          <h3 className="mt-3 font-display text-card-title font-semibold leading-snug text-display group-hover:text-neon">
            {post.title}
          </h3>
          <p className="mt-2 line-clamp-3 font-sans text-base leading-relaxed text-muted">
            {post.description}
          </p>
        </div>
      </StarTransitionLink>
    </article>
  )
}