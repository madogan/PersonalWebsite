import type { ReactNode } from 'react'

export function ArticlePortalFrame({ children }: { children: ReactNode }) {
  return <div className="article-portal-frame relative">{children}</div>
}