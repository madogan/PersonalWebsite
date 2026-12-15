import { PersonalHero } from '@/components/home/personal-hero'
import { SkillsSection } from '@/components/home/skills-section'
import { ExperienceSection } from '@/components/home/experience-section'
import { LatestBlogsSection } from '@/components/home/latest-blogs-section'
import { CertificationsSection } from '@/components/home/certifications-section'
import { PersonJsonLd } from '@/components/home/person-json-ld'
import { siteConfig } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  alternates: {
    canonical: siteConfig.url,
  },
}

export default function Home() {
  return (
    <>
      <PersonJsonLd />
      <PersonalHero />
      <ExperienceSection />
      <SkillsSection />
      <LatestBlogsSection />
      <CertificationsSection />
    </>
  )
}