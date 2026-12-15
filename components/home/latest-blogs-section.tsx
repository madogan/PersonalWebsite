import { getAllPosts } from '@/lib/mdx'
import { getHomeCopy } from '@/lib/home-copy'
import { PostListRow } from '@/components/blog/post-list-row'
import { KervansarayTextLink } from '@/components/kervansaray/text-link'

export function LatestBlogsSection({ lang }: { lang: 'en' | 'tr' }) {
  const copy = getHomeCopy(lang)
  const allPosts = getAllPosts()
  const latestPosts = allPosts.slice(0, 6)
  const total = allPosts.length

  if (latestPosts.length === 0) return null

  return (
    <section id="blogs" className="kervan-section kervan-wrap">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-[clamp(2rem,4vw,2.5rem)] leading-[1.1] tracking-[-0.02em]">
          {copy.latestPosts}
        </h2>
        <KervansarayTextLink href="/blog">{copy.allPosts(total)}</KervansarayTextLink>
      </div>
      <div className="grid md:grid-cols-2 md:gap-x-16">
        {latestPosts.map((post) => (
          <PostListRow key={post.slug} post={post} />
        ))}
      </div>
    </section>
  )
}