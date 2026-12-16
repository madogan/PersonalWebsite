import { getResumeData } from '@/lib/resume'
import { getHomeCopy } from '@/lib/home-copy'
import { NeonSectionKick } from '@/components/neon-girih/section-kick'
import { PublishRhythmPanel } from '@/components/neon-girih/publish-rhythm'

export function AboutSection({ lang }: { lang: 'en' | 'tr' }) {
  const resume = getResumeData()
  const copy = getHomeCopy(lang)

  const focusLines =
    resume.coreSkills?.reliabilityAndSre?.slice(0, 3) ??
    resume.keyStrengths.slice(0, 3)

  const summaryLead = resume.summary.split('. ').slice(0, 2).join('. ') + '.'

  return (
    <section id="about" className="terminal-section terminal-wrap">
      <NeonSectionKick>{copy.aboutKick}</NeonSectionKick>
      <h2 className="text-section-title mt-3 text-display">
        {copy.aboutCmd}
      </h2>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="terminal-panel">
          <NeonSectionKick className="text-neon">
            {copy.aboutPanel}
          </NeonSectionKick>
          <p className="terminal-panel-muted mt-4">{summaryLead}</p>
          <p className="text-meta mt-4 text-gold">{copy.focusHeading}</p>
          <ul className="mt-2 list-inside list-disc space-y-2 font-sans text-base text-muted">
            {focusLines.map((line) => (
              <li key={line.slice(0, 40)}>{line}</li>
            ))}
          </ul>
        </div>
        <PublishRhythmPanel
          lang={lang}
          title={copy.rhythmPanel}
          legendTr={copy.rhythmLegendTr}
          legendEn={copy.rhythmLegendEn}
          legendNone={copy.rhythmLegendNone}
        />
      </div>
    </section>
  )
}
