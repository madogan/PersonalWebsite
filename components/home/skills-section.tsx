import { getResumeData, getSkillCategoryTitle } from '@/lib/resume'
import { getHomeCopy } from '@/lib/home-copy'
import { NeonSectionKick } from '@/components/neon-girih/section-kick'

export function SkillsSection({ lang }: { lang: 'en' | 'tr' }) {
  const resume = getResumeData()
  const copy = getHomeCopy(lang)

  if (!resume.coreSkills) return null

  const skillEntries = Object.entries(resume.coreSkills)

  return (
    <section id="skills" className="terminal-section terminal-wrap">
      <NeonSectionKick>{copy.skills}</NeonSectionKick>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillEntries.map(([category, items]) => (
          <div key={category} className="terminal-panel">
            <h3 className="font-display text-base font-semibold text-neon md:text-lg">
              {getSkillCategoryTitle(category)}
            </h3>
            <ul className="mt-3 list-inside list-disc space-y-2 font-sans text-base text-muted">
              {items.map((item) => (
                <li key={item.slice(0, 48)}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}