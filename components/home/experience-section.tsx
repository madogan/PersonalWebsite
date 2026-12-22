import { getResumeData } from '@/lib/resume'
import { getHomeCopy } from '@/lib/home-copy'
import { NeonSectionKick } from '@/components/neon-girih/section-kick'
import { ResumeSection } from '@/components/resume/resume-section'
import { ExperienceItem } from '@/components/resume/experience-item'
import { FractalSubStarItem } from '@/components/fractal/fractal-sub-star-item'
import { CvPdfDownloadLink } from '@/components/resume/cv-pdf-download-link'

export function ExperienceSection({ lang }: { lang: 'en' | 'tr' }) {
  const resume = getResumeData()
  const copy = getHomeCopy(lang)

  return (
    <section id="experience" className="terminal-section terminal-wrap">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <NeonSectionKick className="min-w-0">{copy.experience}</NeonSectionKick>
        <CvPdfDownloadLink
          label={copy.downloadCv}
          variant="header"
          className="w-full sm:ml-auto sm:w-auto"
        />
      </div>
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