import { getResumeData } from '@/lib/resume'
import { getHomeCopy } from '@/lib/home-copy'
import { SectionKick } from '@/components/kervansaray/section-kick'

export function AboutSection({ lang }: { lang: 'en' | 'tr' }) {
  const resume = getResumeData()
  const copy = getHomeCopy(lang)

  const highlight = resume.experience.slice(0, 3)
  const education = resume.education[0]

  return (
    <section id="about" className="kervan-section kervan-wrap">
      <div className="grid gap-6 md:grid-cols-[300px_1fr] md:gap-[70px]">
        <div>
          <SectionKick>{copy.aboutKick}</SectionKick>
          <h2 className="mt-3 text-[clamp(2rem,4vw,2.5rem)] leading-[1.1] tracking-[-0.02em]">
            {copy.aboutTitle}
          </h2>
        </div>
        <div>
          <p className="max-w-[680px] text-lg leading-relaxed text-muted md:text-[19px]">
            {copy.aboutLead}
          </p>
          <div className="mt-8 flex flex-wrap gap-10 text-[15px] text-muted">
            {highlight.map((exp) => (
              <div key={exp.company}>
                <b className="mb-0.5 block font-serif text-[19px] font-medium text-foreground">
                  {exp.company}
                </b>
                {exp.position} · {exp.startDate.split(' ')[0]}{' '}
                {exp.endDate === 'Present'
                  ? copy.present
                  : `– ${exp.endDate}`}
              </div>
            ))}
            {education ? (
              <div>
                <b className="mb-0.5 block font-serif text-[19px] font-medium text-foreground">
                  {education.institution}
                </b>
                {education.degree}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}