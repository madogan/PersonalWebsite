import Link from 'next/link'
import { cn } from '@/lib/utils'

type Props = {
  href: string
  children: React.ReactNode
  external?: boolean
  download?: string
  className?: string
}

export function TerminalButton({
  href,
  children,
  external,
  download,
  className,
}: Props) {
  const classes = cn(
    'inline-flex items-center border border-neon/60 bg-panel px-4 py-2 font-mono text-sm text-neon',
    'transition-colors hover:border-neon hover:bg-neon/10',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    className
  )

  if (external || download) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        download={download}
        className={classes}
      >
        {children}
      </a>
    )
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  )
}