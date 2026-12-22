import { TerminalButton } from '@/components/neon-girih/terminal-button'
import { CV_PDF_DOWNLOAD_FILENAME, CV_PDF_HREF } from '@/lib/constants'
import { cn } from '@/lib/utils'

type Props = {
  label: string
  variant: 'header' | 'terminal'
  className?: string
}

export function CvPdfDownloadLink({ label, variant, className }: Props) {
  if (variant === 'terminal') {
    return (
      <TerminalButton
        href={CV_PDF_HREF}
        download={CV_PDF_DOWNLOAD_FILENAME}
        className={className}
      >
        {label}
      </TerminalButton>
    )
  }

  return (
    <a
      href={CV_PDF_HREF}
      download={CV_PDF_DOWNLOAD_FILENAME}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex max-w-full items-center justify-center border border-neon/60 bg-panel px-3 py-2 text-center font-mono text-meta text-neon sm:px-4 sm:text-sm',
        'transition-colors hover:border-neon hover:bg-neon/10',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        className
      )}
    >
      {label}
    </a>
  )
}