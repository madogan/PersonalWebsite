import { MotifBackdrop } from '@/components/motifs/motif-backdrop'
import type { ReactNode } from 'react'

export function ArticlePortalFrame({ children }: { children: ReactNode }) {
  return (
    <div className="article-portal-frame relative">
      <MotifBackdrop
        id="M14-b"
        animated
        className="pointer-events-none absolute inset-x-0 top-0 h-48 opacity-25 md:h-64"
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}