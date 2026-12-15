import { getResumeData } from '@/lib/resume'
import { siteConfig } from '@/lib/constants'

const resume = getResumeData()

export const homeCopy = {
  tr: {
    heroTitleBefore: 'Güvenilir sistemler, ',
    heroTitleEmphasis: 'sabırlı',
    heroTitleAfter: ' mühendislik.',
    heroLead: `Ben ${siteConfig.author}. ${resume.personal.location.replace('Turkiye', "Türkiye")}'da gözlemlenebilirlik, performans ve yapay zekâ altyapılarının güvenilirliği üzerine çalışıyor, öğrendiklerimi Türkçe ve İngilizce yazıyorum.`,
    blog: 'Blog',
    resume: 'Özgeçmiş',
    aboutKick: 'Hakkımda',
    aboutTitle: 'Uygulamadan pakete kadar',
    aboutLead:
      '8 yıllık deneyime sahip bir Senior Site Reliability Engineer. Güvenilirliğin, uygulama mantığından paket seviyesine kadar görünürlük gerektirdiğine inanıyor; uygulama, bulut ağı ve çekirdek arasındaki boşluklarda kalan performans darboğazlarını çözüyor. Bugün odağı yapay zekâ çağında SRE: AI/ML ortamlarında yüksek kardinaliteli gözlemlenebilirlik verisiyle otomatik kök neden analizi (RCA) için araçlar geliştiriyor.',
    latestPosts: 'Son yazılar',
    allPosts: (n: number) => `Tüm yazılar (${n}) →`,
    experience: 'Profesyonel deneyim',
    skills: 'Yetkinlikler',
    certifications: 'Sertifikalar',
    present: 'bugün',
  },
  en: {
    heroTitleBefore: 'Reliable systems, ',
    heroTitleEmphasis: 'patient',
    heroTitleAfter: ' engineering.',
    heroLead: `I'm ${siteConfig.author}. Based in ${resume.personal.location}, I work on observability, performance, and AI infrastructure reliability—and write about it in Turkish and English.`,
    blog: 'Blog',
    resume: 'Resume',
    aboutKick: 'About',
    aboutTitle: 'From application to packet',
    aboutLead: resume.summary.split('. ').slice(0, 2).join('. ') + '.',
    latestPosts: 'Latest posts',
    allPosts: (n: number) => `All posts (${n}) →`,
    experience: 'Professional experience',
    skills: 'Skills',
    certifications: 'Certifications',
    present: 'Present',
  },
} as const

export function getHomeCopy(lang: 'en' | 'tr') {
  return homeCopy[lang]
}