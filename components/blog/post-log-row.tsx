import Link from 'next/link'
import type { BlogPost } from '@/lib/mdx'
import { cn } from '@/lib/utils'

export function PostLogRow({ post }: { post: BlogPost }) {
  const localeLabel = post.locale === 'tr' ? 'TR' : 'EN'

  return (
    <article className="border-b border-grid py-5 font-mono">
      <div className="flex flex-wrap items-baseline gap-3 text-xs text-muted">
        <time dateTime={post.date}>{post.date}</time>
        <span
          className={cn(
            'rounded-sm px-1.5 py-0.5 text-[10px] font-semibold tracking-wide',
            post.locale === 'tr'
              ? 'bg-neon/15 text-neon'
              : 'bg-gold/15 text-gold'
          )}
          lang={post.locale}
        >
          {localeLabel}
        </span>
      </div>
      <Link
        href={`/blog/${post.slug}`}
        className="group mt-2 block rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <h3 className="text-lg font-semibold text-display group-hover:text-neon md:text-xl">
          {post.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{post.description}</p>
      </Link>
    </article>
  )
}