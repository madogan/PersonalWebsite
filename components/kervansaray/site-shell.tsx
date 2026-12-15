import { KervansarayTopBorder } from '@/components/kervansaray/top-border'
import { SiteHeader } from '@/components/layout/site-header'

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
  <>
      <KervansarayTopBorder />
      <SiteHeader />
      {children}
    </>
  )
}