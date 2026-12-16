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
      <h2 className="mt-3 font-mono text-2xl font-normal text-display md:text-3xl">
        {copy.aboutCmd}
      </h2>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="terminal-panel">
          <NeonSectionKick className="text-[10px] text-neon">
            {copy.aboutPanel}
          </NeonSectionKick>
          <p className="terminal-panel-muted mt-4">{summaryLead}</p>
          <p className="mt-4 font-mono text-sm text-gold">{copy.focusHeading}</p>
          <ul className="mt-2 list-inside list-disc space-y-2 font-mono text-sm text-muted">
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
