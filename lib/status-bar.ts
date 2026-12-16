import { getAllPosts } from '@/lib/mdx'
import { getResumeData } from '@/lib/resume'

/** Real status-bar fields only — no invented metrics. */
export function getStatusBarData() {
  const posts = getAllPosts()
  const { personal } = getResumeData()

  const locationSlug = personal.location
    .toLowerCase()
    .replace(/,.*$/, '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '') || 'ankara'

  const roleSlug = personal.title
    .toLowerCase()
    .replace(/[^a-z]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32)

  return {
    domain: 'muhammedalidogan.com',
    role:
      roleSlug.includes('sre') || roleSlug.includes('site-reliability')
        ? 'senior-sre'
        : roleSlug,
    location: locationSlug,
    postCount: posts.length,
    latestPublishDate: posts[0]?.date ?? null,
    /** From resume stack (LGTM / OpenTelemetry / Azure). */
    stack: 'lgtm · otel · azure',
  }
}