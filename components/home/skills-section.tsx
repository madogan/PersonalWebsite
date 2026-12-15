import { getResumeData, getSkillCategoryTitle } from '@/lib/resume'
import { getHomeCopy } from '@/lib/home-copy'
import { ResumeSection } from '@/components/resume/resume-section'

export function SkillsSection({ lang }: { lang: 'en' | 'tr' }) {
  const resume = getResumeData()
  const copy = getHomeCopy(lang)

  if (!resume.coreSkills) return null

  const skillEntries = Object.entries(resume.coreSkills)

  return (
    <section id="skills" className="kervan-section kervan-wrap">
      <ResumeSection title={copy.skills}>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {skillEntries.map(([category, items]) => (
            <div
              key={category}
              className="border border-border bg-article-bg/60 p-6"
            >
              <h3 className="mb-3 font-serif text-lg font-medium text-foreground">
                {getSkillCategoryTitle(category)}
              </h3>
              <ul className="space-y-2 text-sm leading-relaxed text-muted">
                {items.map((item, index) => (
                  <li
                    key={index}
                    className="relative border-t border-dashed border-border py-2 pl-6 first:border-t-0"
                  >
                    <span className="absolute left-0 top-3 h-2 w-2 rotate-45 bg-turquoise" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </ResumeSection>
    </section>
  )
}