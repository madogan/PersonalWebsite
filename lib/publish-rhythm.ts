import { getAllPosts, type BlogPost } from '@/lib/mdx'

export type RhythmBar = {
  key: string
  monthLabel: string
  locale: 'tr' | 'en' | 'none'
  height: number
}

const MONTHS_TR = [
  'Oca',
  'Şub',
  'Mar',
  'Nis',
  'May',
  'Haz',
  'Tem',
  'Ağu',
  'Eyl',
  'Eki',
  'Kas',
  'Ara',
] as const

function monthKey(date: string) {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return 'unknown'
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(date: string, lang: 'en' | 'tr') {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return '—'
  if (lang === 'tr') {
    return `${MONTHS_TR[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`
  }
  return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
}

/** One bar per post (chronological), height from reading time for visual variety. */
export function getPublishRhythmBars(lang: 'en' | 'tr'): RhythmBar[] {
  const posts = [...getAllPosts()].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  )
  const maxRt = Math.max(1, ...posts.map((p) => p.readingTime || 1))

  return posts.map((post: BlogPost) => ({
    key: post.slug,
    monthLabel: monthLabel(post.date, lang),
    locale: post.locale ?? 'en',
    height: Math.max(12, Math.round((post.readingTime / maxRt) * 100)),
  }))
}

export function getRhythmMonthTicks(lang: 'en' | 'tr') {
  const posts = getAllPosts()
  const keys = new Set<string>()
  for (const p of posts) {
    keys.add(monthKey(p.date))
  }
  const sorted = [...keys].sort()
  const pick = (k: string) => {
    const [y, m] = k.split('-')
    const d = new Date(Number(y), Number(m) - 1, 1)
    if (lang === 'tr') {
      return `${MONTHS_TR[d.getMonth()]} ${y.slice(2)}`
    }
    return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
  }
  if (sorted.length <= 6) return sorted.map(pick)
  const step = Math.floor(sorted.length / 5)
  const out: string[] = []
  for (let i = 0; i < sorted.length; i += step) {
    out.push(pick(sorted[i]!))
  }
  const last = pick(sorted[sorted.length - 1]!)
  if (out[out.length - 1] !== last) out.push(last)
  return out
}