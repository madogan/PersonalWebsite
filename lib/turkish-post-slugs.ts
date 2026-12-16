/** Turkish blog post slugs (for Edge middleware html lang detection). */
export const turkishPostSlugs = new Set<string>([
  '2025-yapay-zeka-ajani-devrimi-girisimciler-icin-en-potansiyelli-50-is-fikri',
  '2026-gozlemlenebilirlik-trendleri-grafana-labs-gelecek-ongoruleri',
  '2026-teknoloji-dunyasi-yazilim-gelistirmeden-kuantum-devrimine-10-kritik-trend',
  'clawdbot-nedir-web-sitenizin-guvenligi-veri-gizliligi',
  'gercekten-faydali-yapay-zeka-yatirimin-karsiligini-veren-sistemler-insa-etmek',
  'google-prompt-engineering-rehberi-yapay-zekadan-maksimum-verim-alma-stratejileri',
  'grafana-ai-olay-mudahalesi-devrimi',
  'grafana-assistant-genel-erisime-acildi-ai-destekli-gozlemlenebilirlikte-yeni-donem',
  'hangi-yapay-zeka-modeli-sizin-icin-uygun-llm-slm-fm-karsilastirmasi',
  'is-sureclerinde-yeni-donem-kurumsal-ai-agent-mimarisi-ve-stratejileri',
  'karmasik-llm-ajanlarini-test-etme-rehberi-degerlendirme-optimizasyon-stratejileri',
  'kurumsal-kod-guvenliginde-yeni-standart-on-premise-air-gapped-ai-deneyimi',
  'langchain-deep-agents-planlama-ve-delegasyon-framework',
  'musteri-deneyiminde-yeni-donem-yapay-zeka-iletisim-ajanlari-ve-isletmenize-saglayacagi-faydalar',
  'opentelemetry-ve-grafana-labs-2026-vizyonu-ve-yeni-teknolojiler',
  'operasyonel-verimlilikten-inovasyona-kurumsal-ai-stratejisinin-gelecegi',
  'react-19-grafanaya-geliyor-eklentilerinizi-yeni-nesil-mimariye-nasil-hazirlarsiniz',
  'sabit-bilgiden-dinamik-yeteneklere-ai-ajanlarini-egitmenin-yeni-yolu',
  'sre-ve-yapay-zeka-karmasik-sistemleri-yonetmede-grafana-assistantin-rolu',
  'statik-kurallardan-semantik-kararlara-langflow-smart-router-ile-esnek-is-akislari',
  'the-architects-guide-to-hybrid-search-rrf-and-rag-in-the-ai-era-tr',
  'veri-gizliliginde-devrim-federatif-ogrenme-ve-sifreli-ai-ajanlari',
  'yapay-zeka-ajanlarini-yonetmek-is-dunyasi-icin-yeni-muhendislik-standarti',
  'yapay-zeka-destekli-yazilim-gelistirme-guvenlik-strateji-rehberi',
  'yapay-zeka-girisimlerinde-urun-pazar-uyumu-pmf-nasil-saglanir',
  'yapay-zeka-sistemlerini-hacklemek-llm-caginda-adversarial-riskleri-anlamak',
  'yapay-zeka-sozlugu-makine-ogrenmesi-derin-ogrenme-ureten-ai-farklari',
  'yapay-zekada-agentic-devrim-chatbotlardan-otonom-is-akislarina-gecis',
])

export function getHtmlLangForPath(pathname: string): 'en' | 'tr' {
  const match = pathname.match(/^\/blog\/([^/]+)\/?$/)
  if (match && turkishPostSlugs.has(match[1])) {
    return 'tr'
  }
  return 'en'
}