import { cn } from '@/lib/utils'

type Props = {
  date: string
  locale: 'en' | 'tr'
  className?: string
}

export function PostDateArch({ date, locale, className }: Props) {
  const d = new Date(date)
  const day = d.getDate()
  const month = d.toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US', {
    month: 'short',
  })

  return (
    <div
      className={cn(
        'flex h-20 w-16 flex-col items-center justify-end bg-sand pb-2.5 font-serif leading-none',
        className
      )}
      style={{
        clipPath:
          "path('M0 80 L0 34 Q0 8 32 0 Q64 8 64 34 L64 80 Z')",
      }}
    >
      <span className="text-2xl font-semibold text-terracotta">{day}</span>
      <span className="mt-1 text-[11px] uppercase tracking-wider text-muted">
        {month}
      </span>
    </div>
  )
}