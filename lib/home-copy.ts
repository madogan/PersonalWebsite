import { getResumeData } from '@/lib/resume'
import { siteConfig } from '@/lib/constants'

const resume = getResumeData()

export const homeCopy = {
  tr: {
    heroKick: `// ${resume.personal.title.toUpperCase()}`,
    heroCmd1: '> güvenilirlik --gözlemlenebilirlik --performans',
    heroCmd2: '> odak: ai/ml altyapılarında otomatik RCA',
    blog: './blog',
    resume: './özgeçmiş',
    github: 'github',
    linkedin: 'linkedin',
    cvPdf: './cv.pdf',
    downloadCv: 'CV İndir (PDF)',
    aboutKick: '01 · HAKKINDA',
    aboutCmd: 'cat hakkimda.md',
    aboutPanel: 'HAKKINDA.MD',
    rhythmPanel: 'YAYIN RİTMİ',
    rhythmLegendTr: 'TR',
    rhythmLegendEn: 'EN',
    rhythmLegendNone: 'DİL ETİKETİ YOK',
    focusHeading: '## odak',
    latestPosts: '02 · BLOG',
    blogCmd: 'tail -f yazilar.log',
    allPosts: 'tüm yazılar ->',
    experience: '03 · DENEYİM',
    experienceCmd: 'grep -r experience ~/resume',
    skills: '04 · YETKİNLİKLER',
    certifications: '05 · SERTİFİKALAR',
    present: 'bugün',
  },
  en: {
    heroKick: `// ${resume.personal.title.toUpperCase()}`,
    heroCmd1: '> reliability --observability --performance',
    heroCmd2: '> focus: automated RCA in AI/ML infra',
    blog: './blog',
    resume: './resume',
    github: 'github',
    linkedin: 'linkedin',
    cvPdf: './cv.pdf',
    downloadCv: 'Download CV (PDF)',
    aboutKick: '01 · ABOUT',
    aboutCmd: 'cat about.md',
    aboutPanel: 'ABOUT.MD',
    rhythmPanel: 'PUBLISH RHYTHM',
    rhythmLegendTr: 'TR',
    rhythmLegendEn: 'EN',
    rhythmLegendNone: 'NO LOCALE',
    focusHeading: '## focus',
    latestPosts: '02 · BLOG',
    blogCmd: 'tail -f posts.log',
    allPosts: 'all posts ->',
    experience: '03 · EXPERIENCE',
    experienceCmd: 'grep -r experience ~/resume',
    skills: '04 · SKILLS',
    certifications: '05 · CERTIFICATIONS',
    present: 'Present',
  },
} as const

export function getHomeCopy(lang: 'en' | 'tr') {
  return homeCopy[lang]
}

export function getHeroName() {
  return siteConfig.author.toUpperCase()
}