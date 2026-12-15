import { cookies, headers } from 'next/headers'

export async function getSiteLang(): Promise<'en' | 'tr'> {
  const headersList = await headers()
  const cookieStore = await cookies()
  const langHeader = headersList.get('x-html-lang')
  const langCookie = cookieStore.get('html-lang')?.value
  if (langHeader === 'tr' || langCookie === 'tr') return 'tr'
  return 'en'
}