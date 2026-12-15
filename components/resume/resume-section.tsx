import { SectionKick } from '@/components/kervansaray/section-kick'
import { cn } from '@/lib/utils'

type ResumeSectionProps = {
  title: string
  kick?: string
  children: React.ReactNode
  className?: string
}

export function ResumeSection({
  title,
  kick,
  children,
  className,
}: ResumeSectionProps) {
  return (
    <section className={cn('mb-10', className)}>
      {kick ? <SectionKick>{kick}</SectionKick> : null}
      <h2
        className={cn(
          'mb-6 font-serif text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] tracking-[-0.02em]',
          kick ? 'mt-3' : ''
        )}
      >
        {title}
      </h2>
      <div className="space-y-4 md:space-y-6">{children}</div>
    </section>
  )
}