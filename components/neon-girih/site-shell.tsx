import { SiteHeader } from '@/components/layout/site-header'

export function NeonSiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="site-chrome relative z-50">
        <SiteHeader />
      </div>
      {children}
    </>
  )
}