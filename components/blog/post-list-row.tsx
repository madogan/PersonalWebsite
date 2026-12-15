import Link from 'next/link'
import { PostDateArch } from '@/components/kervansaray/post-date-arch'
import type { BlogPost } from '@/lib/mdx'
import { cn } from '@/lib/utils'

export function PostListRow({ post }: { post: BlogPost }) {
  const tagLabel = `${post.locale === 'tr' ? 'TR' : 'EN'} · ${post.tags[0] ?? 'Blog'}`

  return (
    <article className="grid grid-cols-[64px_1fr] gap-5 border-b border-border py-7">
      <PostDateArch date={post.date} locale={post.locale} />
      <Link
        href={`/blog/${post.slug}`}
        className={cn(
          'group rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise focus-visible:ring-offset-2 focus-visible:ring-offset-background'
        )}
      >
        <span
          className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-turquoise"
          lang={post.locale}
        >
          {tagLabel}
        </span>
        <h2 className="font-serif text-[23px] leading-[1.22] tracking-[-0.01em] group-hover:text-terracotta">
          {post.title}
        </h2>
        <p className="mt-2 text-base text-muted">{post.description}</p>
      </Link>
    </article>
  )
}