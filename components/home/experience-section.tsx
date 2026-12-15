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
      <h2 className="mt-3 font-mono text-2xl font-normal text-display md:text-3xl">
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