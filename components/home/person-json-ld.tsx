import { siteConfig } from '@/lib/constants'
import { getResumeData } from '@/lib/resume'

export function PersonJsonLd() {
  const resume = getResumeData()
  const personal = resume.personal

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.author,
    jobTitle: personal.title,
    description: siteConfig.description,
    url: siteConfig.url,
    email: personal.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: personal.location,
    },
    sameAs: [siteConfig.links.linkedin, siteConfig.links.github],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}