import { getStatusBarData } from '@/lib/status-bar'

export function NeonStatusBar() {
  const data = getStatusBarData()
  const latest = data.latestPublishDate ?? '—'

  return (
    <div
      className="border-b border-grid bg-panel font-mono text-[11px] text-muted md:bg-panel/90 md:text-xs"
      role="status"
      aria-label="Site status"
    >
      <div className="relative max-md:overflow-hidden md:status-bar-scroll-wrap md:terminal-wrap">
        <div className="flex min-h-9 w-full max-w-full flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1 max-md:py-1.5 md:h-[34px] md:min-w-0 md:flex-wrap md:items-center md:gap-0 md:gap-y-1 md:px-0 md:py-2">
          <StatusSegment
            showDivider={false}
            className="text-neon max-md:basis-full max-md:w-full"
          >
            {data.domain}
          </StatusSegment>
          <StatusSegment label="yazı" value={String(data.postCount)} />
          <StatusSegment
            label="konum"
            value={data.location}
            className="max-[359px]:hidden"
          />
          <StatusSegment label="rol" value={data.role} />
          <StatusSegment
            label="son yayın"
            value={latest}
            className="hidden min-[360px]:inline-flex"
          />
          <StatusSegment label="yığın" value={data.stack} className="hidden md:inline-flex" />
        </div>
      </div>
    </div>
  )
}

function StatusSegment({
  label,
  value,
  children,
  className = '',
  showDivider = true,
}: {
  label?: string
  value?: string
  children?: React.ReactNode
  className?: string
  showDivider?: boolean
}) {
  return (
    <span
      className={`inline-flex max-w-full items-center whitespace-nowrap border-l border-grid/60 pl-3 first:border-l-0 first:pl-0 max-md:min-w-0 max-md:shrink md:shrink-0 md:border-l-0 md:pl-0 ${className}`}
    >
      <span
        className={`mr-3 hidden text-grid md:inline ${showDivider ? '' : 'md:hidden'}`}
        aria-hidden
      >
        │
      </span>
      {children ??
        (label ? (
          <>
            <span className="text-neon/90">{label}</span>
            <span className="text-foreground/85">: {value}</span>
          </>
        ) : (
          value
        ))}
    </span>
  )
}