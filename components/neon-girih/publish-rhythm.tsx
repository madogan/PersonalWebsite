import { getPublishRhythmBars, getRhythmMonthTicks } from '@/lib/publish-rhythm'
import { NeonSectionKick } from '@/components/neon-girih/section-kick'
import { cn } from '@/lib/utils'

type Props = {
  lang: 'en' | 'tr'
  title: string
  legendTr: string
  legendEn: string
  legendNone: string
}

export function PublishRhythmPanel({
  lang,
  title,
  legendTr,
  legendEn,
  legendNone,
}: Props) {
  const bars = getPublishRhythmBars(lang)
  const ticks = getRhythmMonthTicks(lang)

  return (
    <div className="terminal-panel flex h-full flex-col">
      <NeonSectionKick className="text-[10px] text-muted">{title}</NeonSectionKick>
      <div className="mt-4 flex h-32 flex-1 items-end gap-px border-b border-grid pb-1 md:h-36">
        {bars.map((bar) => (
          <RhythmBar
            key={bar.key}
            height={bar.height}
            locale={bar.locale}
            title={bar.monthLabel}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[9px] text-muted">
        {ticks.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-4 font-mono text-[10px] text-muted">
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 bg-neon" aria-hidden />
          {legendTr}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 bg-gold" aria-hidden />
          {legendEn}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 bg-muted" aria-hidden />
          {legendNone}
        </li>
      </ul>
    </div>
  )
}

function RhythmBar({
  height,
  locale,
  title,
}: {
  height: number
  locale: 'tr' | 'en' | 'none'
  title: string
}) {
  return (
    <div
      className={cn(
        'min-w-[3px] max-w-[6px] flex-1 rounded-t-sm',
        locale === 'tr' && 'bg-neon',
        locale === 'en' && 'bg-gold',
        locale === 'none' && 'bg-muted/50'
      )}
      style={{ height: `${height}%`, minHeight: '8px' }}
      title={title}
    />
  )
}