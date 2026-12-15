import Link from 'next/link'
import { cn } from '@/lib/utils'

type Props = {
  href: string
  children: React.ReactNode
  className?: string
  external?: boolean
}

export function KervansarayTextLink({
  href,
  children,
  className,
  external,
}: Props) {
  const classes = cn(
    'font-semibold text-inherit underline decoration-terracotta decoration-[1.5px] underline-offset-[3px]',
    'transition-colors duration-200 hover:text-terracotta',
    'rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise focus-visible:ring-offset-2 focus-visible:ring-offset-background',
    className
  )

  if (external || href.startsWith('http') || href.startsWith('mailto:')) {
    return (
      <a
        href={href}
        className={classes}
        target={href.startsWith('mailto:') ? undefined : '_blank'}
        rel={href.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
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