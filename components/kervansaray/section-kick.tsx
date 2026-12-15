import { cn } from '@/lib/utils'

export function SectionKick({
  children,
  className,
  lang,
}: {
  children: React.ReactNode
  className?: string
  lang?: string
}) {
  return (
    <span
      lang={lang}
      className={cn(
        'text-kick font-semibold uppercase tracking-[0.2em] text-turquoise',
        className
      )}
    >
      {children}
    </span>
  )
}