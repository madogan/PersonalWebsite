import Link from 'next/link'
import { siteConfig, VERSION } from '@/lib/constants'
import { getResumeData } from '@/lib/resume'
import { cn } from '@/lib/utils'

export function Footer() {
  const currentYear = new Date().getFullYear()
  const { personal } = getResumeData()

  return (
    <footer
      id="contact"
      className={cn(
        'mt-16 border-t border-grid bg-footer-bg font-mono text-sm text-footer-text no-print'
      )}
    >
      <div className="terminal-wrap flex flex-wrap items-center justify-between gap-4 py-8">
        <span>
          © {currentYear} {siteConfig.author}
        </span>
        <span className="flex flex-wrap items-center gap-2 text-xs md:text-sm">
          <a
            href={`mailto:${personal.email}`}
            className="text-neon/90 transition-colors hover:text-neon focus:outline-none focus-visible:ring-2 focus-visible:ring-neon"
          >
            {personal.email}
          </a>
          <span aria-hidden>·</span>
          {siteConfig.links.github ? (
            <Link
              href={siteConfig.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-neon focus:outline-none focus-visible:ring-2 focus-visible:ring-neon"
            >
              {personal.github ?? 'GitHub'}
            </Link>
          ) : null}
          <span aria-hidden>·</span>
          {siteConfig.links.linkedin ? (
            <Link
              href={siteConfig.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-neon focus:outline-none focus-visible:ring-2 focus-visible:ring-neon"
            >
              {personal.linkedin ?? 'LinkedIn'}
            </Link>
          ) : null}
        </span>
        <span className="sr-only">v{VERSION}</span>
      </div>
    </footer>
  )
}