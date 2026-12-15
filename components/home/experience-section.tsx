import { getResumeData } from '@/lib/resume'
import { getHomeCopy } from '@/lib/home-copy'
import { ResumeSection } from '@/components/resume/resume-section'
import { ExperienceItem } from '@/components/resume/experience-item'

export function ExperienceSection({ lang }: { lang: 'en' | 'tr' }) {
  const resume = getResumeData()
  const copy = getHomeCopy(lang)

  return (
    <section id="experience" className="kervan-section kervan-wrap">
      <ResumeSection title={copy.experience}>
        {resume.experience.map((exp, index) => (
          <ExperienceItem key={index} {...exp} lang={lang} />
        ))}
      </ResumeSection>
    </section>
  )
}