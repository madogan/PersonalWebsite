import { getResumeData } from '@/lib/resume'
import { getHomeCopy } from '@/lib/home-copy'
import { NeonSectionKick } from '@/components/neon-girih/section-kick'
import { ResumeSection } from '@/components/resume/resume-section'
import { ExperienceItem } from '@/components/resume/experience-item'
import { FractalSubStarItem } from '@/components/fractal/fractal-sub-star-item'

export function ExperienceSection({ lang }: { lang: 'en' | 'tr' }) {
  const resume = getResumeData()
  const copy = getHomeCopy(lang)

  return (
    <section id="experience" className="terminal-section terminal-wrap">
      <NeonSectionKick>{copy.experience}</NeonSectionKick>
      <h2 className="text-section-title mt-3 text-display">
        {copy.experienceCmd}
      </h2>
      <div className="mt-8">
        <ResumeSection title="">
          {resume.experience.map((exp, index) => (
            <FractalSubStarItem key={index} index={index}>
              <ExperienceItem {...exp} lang={lang} />
            </FractalSubStarItem>
          ))}
        </ResumeSection>
      </div>
    </section>
  )
}