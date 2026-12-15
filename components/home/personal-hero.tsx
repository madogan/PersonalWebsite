import { getResumeData } from '@/lib/resume'
import { getHomeCopy } from '@/lib/home-copy'
import { SectionKick } from '@/components/kervansaray/section-kick'
import { SeljukHeroRosette } from '@/components/kervansaray/seljuk-hero-rosette'
import { KervansarayTextLink } from '@/components/kervansaray/text-link'
import { siteConfig } from '@/lib/constants'

export function PersonalHero({ lang }: { lang: 'en' | 'tr' }) {
  const resume = getResumeData()
  const copy = getHomeCopy(lang)

  return (
    <section
      id="home"
      className="kervan-wrap grid items-center gap-9 py-10 md:grid-cols-[1.15fr_0.85fr] md:gap-[70px] md:py-[70px]"
    >
      <div className="order-2 md:order-1">
        <SectionKick lang="en">{resume.personal.title}</SectionKick>
        <h1 className="mt-[18px] text-[clamp(2.875rem,6vw,5.25rem)] leading-[1.02] tracking-[-0.025em]">
          {copy.heroTitleBefore}
          <em className="font-normal not-italic text-terracotta">
            {copy.heroTitleEmphasis}
          </em>
          {copy.heroTitleAfter}
        </h1>
        <p className="mt-6 max-w-[540px] text-xl text-muted">{copy.heroLead}</p>
        <div className="mt-8 flex flex-wrap gap-6">
          <KervansarayTextLink href="/blog">{copy.blog}</KervansarayTextLink>
          <KervansarayTextLink href="/#experience">{copy.resume}</KervansarayTextLink>
          <KervansarayTextLink href={siteConfig.links.github} external>
            GitHub
          </KervansarayTextLink>
          <KervansarayTextLink href={siteConfig.links.linkedin} external>
            LinkedIn
          </KervansarayTextLink>
        </div>
      </div>
      <div className="order-1 flex justify-center md:order-2 md:justify-end">
        <SeljukHeroRosette className="max-w-[280px] md:max-w-[420px]" />
      </div>
    </section>
  )
}