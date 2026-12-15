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
      className={cn('mt-20 bg-footer-bg text-[15px] text-footer-text no-print')}
    >
      <div className="kervan-wrap flex flex-wrap items-center justify-between gap-5 py-12">
        <span>
          © {currentYear} {siteConfig.author}
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <a
            href={`mailto:${personal.email}`}
            className="rounded-sm underline-offset-2 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
          >
            {personal.email}
          </a>
          <span aria-hidden>·</span>
          {siteConfig.links.github ? (
            <Link
              href={siteConfig.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
            >
              GitHub
            </Link>
          ) : null}
          <span aria-hidden>·</span>
          {siteConfig.links.linkedin ? (
            <Link
              href={siteConfig.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
            >
              LinkedIn
            </Link>
          ) : null}
        </span>
        <span className="sr-only">Site version {VERSION}</span>
      </div>
    </footer>
  )
}