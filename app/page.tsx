import { PersonalHero } from '@/components/home/personal-hero'
import { AboutSection } from '@/components/home/about-section'
import { LatestBlogsSection } from '@/components/home/latest-blogs-section'
import { ExperienceSection } from '@/components/home/experience-section'
import { SkillsSection } from '@/components/home/skills-section'
import { CertificationsSection } from '@/components/home/certifications-section'
import { HomeContactSection } from '@/components/home/home-contact-section'
import { PersonJsonLd } from '@/components/home/person-json-ld'
import { FractalScrollHome } from '@/components/fractal/fractal-scroll-home'
import { FractalScrollSection } from '@/components/fractal/fractal-scroll-section'
import { siteConfig } from '@/lib/constants'
import { getSiteLang } from '@/lib/site-lang'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  alternates: {
    canonical: siteConfig.url,
  },
}

export default async function Home() {
  const lang = await getSiteLang()
  const levelLabels =
    lang === 'tr'
      ? ['Ana', 'Hakkında', 'Blog', 'Özgeçmiş', 'İletişim']
      : ['Home', 'About', 'Blog', 'Resume', 'Contact']

  return (
    <>
      <PersonJsonLd />
      <FractalScrollHome
        levelLabels={levelLabels}
        tail={
          <>
            <SkillsSection lang={lang} />
            <CertificationsSection lang={lang} />
          </>
        }
      >
        <FractalScrollSection index={0} heroSlot>
          <PersonalHero lang={lang} />
        </FractalScrollSection>
        <FractalScrollSection index={1}>
          <AboutSection lang={lang} />
        </FractalScrollSection>
        <FractalScrollSection index={2}>
          <LatestBlogsSection lang={lang} />
        </FractalScrollSection>
        <FractalScrollSection index={3}>
          <ExperienceSection lang={lang} />
        </FractalScrollSection>
        <FractalScrollSection index={4}>
          <HomeContactSection lang={lang} />
        </FractalScrollSection>
      </FractalScrollHome>
    </>
  )
}