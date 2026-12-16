import { getHomeCopy, getHeroName } from '@/lib/home-copy'
import { NeonSectionKick } from '@/components/neon-girih/section-kick'
import { TerminalButton } from '@/components/neon-girih/terminal-button'
import { NeonRosette } from '@/components/neon-girih/neon-rosette'
import { GirihHeroBackdrop } from '@/components/neon-girih/girih-hero-backdrop'
import { siteConfig } from '@/lib/constants'

export function PersonalHero({ lang }: { lang: 'en' | 'tr' }) {
  const copy = getHomeCopy(lang)
  return (
    <section id="home" className="hero-section relative overflow-hidden">
      <GirihHeroBackdrop />
      <div className="terminal-wrap relative grid items-center gap-10 py-12 md:grid-cols-[1.1fr_0.9fr] md:gap-12 md:py-16">
        <div className="hero-copy">
          <NeonSectionKick>{copy.heroKick}</NeonSectionKick>
          <h1 className="mt-4 text-[clamp(2.25rem,6vw,4.5rem)] leading-[0.95] tracking-[0.04em] text-neon">
            {getHeroName()}
          </h1>
          <p className="hero-body mt-6 font-mono text-sm text-muted md:text-base">
            {copy.heroCmd1}
          </p>
          <p className="hero-body mt-2 font-mono text-sm text-muted md:text-base">
            {copy.heroCmd2}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <TerminalButton href="/blog">{copy.blog}</TerminalButton>
            <TerminalButton href="/#experience">{copy.resume}</TerminalButton>
            <TerminalButton href={siteConfig.links.github} external>
              {copy.github}
            </TerminalButton>
          </div>
        </div>
        <div className="hero-rosette-column flex justify-center md:justify-end">
          <div className="w-full max-w-[320px] md:max-w-[380px]">
            <p className="hero-rosette-label mb-2 font-mono text-[10px] uppercase tracking-widest text-muted">
              neon-rosette · eight-point girih
            </p>
            <NeonRosette />
          </div>
        </div>
      </div>
    </section>
  )
}