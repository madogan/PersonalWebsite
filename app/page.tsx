import { PersonalHero } from '@/components/home/personal-hero'
import { AboutSection } from '@/components/home/about-section'
import { LatestBlogsSection } from '@/components/home/latest-blogs-section'
import { ExperienceSection } from '@/components/home/experience-section'
import { SkillsSection } from '@/components/home/skills-section'
import { CertificationsSection } from '@/components/home/certifications-section'
import { PersonJsonLd } from '@/components/home/person-json-ld'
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

  return (
    <>
      <PersonJsonLd />
      <PersonalHero lang={lang} />
      <AboutSection lang={lang} />
      <LatestBlogsSection lang={lang} />
      <ExperienceSection lang={lang} />
      <SkillsSection lang={lang} />
      <CertificationsSection lang={lang} />
    </>
  )
}