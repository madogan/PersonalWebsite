export const blogUi = {
  en: {
    readMore: 'Read more',
    minRead: 'min read',
    goBack: 'Go back',
    relatedPosts: 'Related Posts',
    noPosts: 'No blog posts yet. Check back soon!',
    noFilterMatch:
      'No posts match your filters. Try adjusting your search query or language filter.',
    readInTurkish: 'Read in Turkish',
    readInEnglish: 'Read in English',
  },
  tr: {
    readMore: 'Devamını oku',
    minRead: 'dk okuma',
    goBack: 'Geri dön',
    relatedPosts: 'İlgili Yazılar',
    noPosts: 'Henüz blog yazısı yok. Yakında tekrar kontrol edin!',
    noFilterMatch:
      'Filtrelerinizle eşleşen yazı yok. Arama veya dil filtresini değiştirmeyi deneyin.',
    readInTurkish: 'Türkçe oku',
    readInEnglish: 'İngilizce oku',
  },
} as const

export function getBlogUi(locale: 'en' | 'tr') {
  return blogUi[locale]
}