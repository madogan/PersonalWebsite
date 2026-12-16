import { cn } from '@/lib/utils'

type Props = {
  children: React.ReactNode
  className?: string
}

export function NeonSectionKick({ children, className }: Props) {
  return (
    <p
      className={cn(
        'font-mono text-xs font-semibold uppercase tracking-[0.22em] text-gold',
        className
      )}
    >
      {children}
    </p>
  )
}