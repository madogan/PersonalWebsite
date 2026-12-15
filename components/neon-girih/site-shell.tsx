import { NeonStatusBar } from '@/components/neon-girih/status-bar'
import { SiteHeader } from '@/components/layout/site-header'

export function NeonSiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NeonStatusBar />
      <SiteHeader />
      {children}
    </>
  )
}