import { getResumeData } from '@/lib/resume'

const SITE_URL = 'https://muhammedalidogan.com'

/** Display name with Turkish characters (e.g. MUHAMMED ALİ DOĞAN → Muhammed Ali Doğan). */
function formatAuthorName(raw: string): string {
  return raw
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0) + part.slice(1).toLocaleLowerCase('tr-TR'))
    .join(' ')
}

export function getSiteConfig() {
  const { personal } = getResumeData()
  const author = formatAuthorName(personal.name)
  const title = personal.title
  const tagline = personal.tagline
  const description = `${title}. ${tagline}.`

  return {
    author,
    title,
    tagline,
    /** Site / OG title: person name and role */
    name: `${author} — ${title}`,
    description,
    url: SITE_URL,
    links: {
      github: 'https://github.com/madogan',
      linkedin: 'https://www.linkedin.com/in/madogan',
    },
  }
}

export type SiteConfig = ReturnType<typeof getSiteConfig>