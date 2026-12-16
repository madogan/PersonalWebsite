import { getAllPosts } from '@/lib/mdx'
import { getHomeCopy } from '@/lib/home-copy'
import { BlogStarCard } from '@/components/blog/blog-star-card'
import { FractalSubStarItem } from '@/components/fractal/fractal-sub-star-item'
import { NeonSectionKick } from '@/components/neon-girih/section-kick'
import { TerminalButton } from '@/components/neon-girih/terminal-button'

export function LatestBlogsSection({ lang }: { lang: 'en' | 'tr' }) {
  const copy = getHomeCopy(lang)
  const latestPosts = getAllPosts().slice(0, 6)

  if (latestPosts.length === 0) return null

  return (
    <section id="blog" className="terminal-section terminal-wrap">
      <NeonSectionKick>{copy.latestPosts}</NeonSectionKick>
      <h2 className="text-section-title mt-3 text-display">
        {copy.blogCmd}
      </h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {latestPosts.slice(0, 4).map((post, i) => (
          <FractalSubStarItem key={post.slug} index={i}>
            <BlogStarCard post={post} />
          </FractalSubStarItem>
        ))}
      </div>
      <div className="mt-8">
        <TerminalButton href="/blog">{copy.allPosts}</TerminalButton>
      </div>
    </section>
  )
}