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
          className={cn(
            'fractal-star-tile relative flex h-full min-h-[200px] flex-col justify-between',
            'rounded-sm border border-grid bg-panel/90 p-4 transition-colors',
            'hover:border-neon/60 hover:bg-panel'
          )}
        >
          <div
            className="pointer-events-none absolute inset-2 opacity-40"
            aria-hidden
          >
            <svg viewBox="0 0 100 100" className="h-full w-full text-neon">
              <polygon
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
                points="50,14 58,36 82,28 68,50 82,72 58,64 50,86 42,64 18,72 32,50 18,28 42,36"
              />
            </svg>
          </div>
          <div className="relative z-10 text-xs text-muted">
            <time dateTime={post.date}>{post.date}</time>
            <span
              className={cn(
                'ml-2 rounded-sm px-1.5 py-0.5 text-[10px] font-semibold',
                post.locale === 'tr' ? 'bg-neon/15 text-neon' : 'bg-gold/15 text-gold'
              )}
            >
              {localeLabel}
            </span>
          </div>
          <h3 className="relative z-10 mt-3 font-mono text-base font-semibold leading-snug text-display group-hover:text-neon md:text-lg">
            {post.title}
          </h3>
          <p className="relative z-10 mt-2 line-clamp-3 text-sm text-muted">
            {post.description}
          </p>
        </div>
      </StarTransitionLink>
    </article>
  )
}