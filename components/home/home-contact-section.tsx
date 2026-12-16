import { getResumeData } from '@/lib/resume'
import { getHomeCopy } from '@/lib/home-copy'
import { NeonSectionKick } from '@/components/neon-girih/section-kick'
import { siteConfig } from '@/lib/constants'
import Link from 'next/link'

export function HomeContactSection({ lang }: { lang: 'en' | 'tr' }) {
  const { personal } = getResumeData()
  const isTr = lang === 'tr'

  return (
    <section id="contact" className="terminal-section terminal-wrap">
      <NeonSectionKick>{isTr ? '04 · İLETİŞİM' : '04 · CONTACT'}</NeonSectionKick>
      <h2 className="text-section-title mt-3 text-display">
        {isTr ? 'ssh contact@madogan' : 'ssh contact@madogan'}
      </h2>
      <ul className="mt-6 space-y-3 font-sans text-base text-muted md:text-[17px]">
        <li>
          <span className="text-gold">email</span>:{' '}
          <a className="text-neon hover:underline" href={`mailto:${personal.email}`}>
            {personal.email}
          </a>
        </li>
        <li>
          <span className="text-gold">github</span>:{' '}
          <Link className="text-neon hover:underline" href={siteConfig.links.github} target="_blank">
            {personal.github ?? 'madogan'}
          </Link>
        </li>
        <li>
          <span className="text-gold">linkedin</span>:{' '}
          <Link
            className="text-neon hover:underline"
            href={siteConfig.links.linkedin}
            target="_blank"
          >
            {personal.linkedin ?? 'madogan'}
          </Link>
        </li>
        <li>
          <span className="text-gold">{isTr ? 'konum' : 'location'}</span>:{' '}
          {personal.location}
        </li>
      </ul>
    </section>
  )
}