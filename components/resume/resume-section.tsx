import { cn } from '@/lib/utils'

type ResumeSectionProps = {
  title: string
  children: React.ReactNode
  className?: string
}

export function ResumeSection({
  title,
  children,
  className,
}: ResumeSectionProps) {
  return (
    <section className={cn('mb-12', className)}>
      {title ? (
        <h2 className="mb-6 font-mono text-xl text-display sm:text-2xl">{title}</h2>
      ) : null}
      <div className="space-y-4 md:space-y-6">{children}</div>
    </section>
  )
}
