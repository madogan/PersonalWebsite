import React from 'react'
import { cn } from '@/lib/utils'
import { getHomeCopy } from '@/lib/home-copy'

type ExperienceItemProps = {
  company: string
  position: string
  location: string
  startDate: string
  endDate: string
  description: string[]
  note?: string
  lang?: 'en' | 'tr'
}

function parseLinks(text: string): React.ReactNode {
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g
  const parts: React.ReactNode[] = []
  let lastIndex = 0
  let match

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index))
    }
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-terracotta underline decoration-terracotta/60 underline-offset-2"
      >
        {match[1]}
      </a>
    )
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex))
  }

  return parts.length > 0 ? parts : text
}

export function ExperienceItem({
  company,
  position,
  location,
  startDate,
  endDate,
  description,
  note,
  lang = 'en',
}: ExperienceItemProps) {
  const copy = getHomeCopy(lang)
  const end =
    endDate === 'Present' ? copy.present : endDate

  return (
    <article className="border-b border-border py-8 last:border-0">
      <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="font-serif text-xl font-medium text-foreground md:text-2xl">
            {position}
          </h3>
          <p className="text-lg font-semibold text-terracotta">{company}</p>
          <p className="text-sm text-muted">{location}</p>
        </div>
        <p className={cn('text-sm font-semibold text-muted md:text-right')}>
          {startDate} – {end}
        </p>
      </div>
      <ul className="space-y-2 text-sm leading-relaxed text-muted md:text-base">
        {description.map((item, index) => (
          <li
            key={index}
            className="relative border-t border-dashed border-border py-2 pl-6 first:border-t-0"
          >
            <span className="absolute left-0 top-3 h-2 w-2 rotate-45 bg-turquoise" />
            {parseLinks(item)}
          </li>
        ))}
      </ul>
      {note ? (
        <p className="mt-4 border-l-2 border-terracotta/40 bg-sand/30 py-2 pl-4 text-sm italic text-muted">
          {parseLinks(note)}
        </p>
      ) : null}
    </article>
  )
}