import { getStatusBarData } from '@/lib/status-bar'

export function NeonStatusBar() {
  const data = getStatusBarData()
  const latest = data.latestPublishDate ?? '—'

  return (
    <div
      className="border-b border-grid bg-panel/90 font-mono text-[11px] text-muted md:text-xs"
      role="status"
      aria-label="Site status"
    >
      <div className="terminal-wrap overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex h-9 min-w-max items-center gap-0 py-0 md:h-[34px] md:flex-wrap md:gap-y-1 md:py-2">
          <StatusSegment showDivider={false} className="text-neon">
            {data.domain}
          </StatusSegment>
          <StatusSegment label="rol" value={data.role} />
          <StatusSegment label="konum" value={data.location} className="hidden min-[400px]:inline" />
          <StatusSegment label="yazı" value={String(data.postCount)} />
          <StatusSegment
            label="son yayın"
            value={latest}
            className="hidden sm:inline"
          />
          <StatusSegment
            label="yığın"
            value={data.stack}
            className="hidden md:inline"
          />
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
      className={`inline-flex shrink-0 items-center whitespace-nowrap border-l border-grid/60 pl-3 first:border-l-0 first:pl-0 md:border-l-0 md:pl-0 ${className}`}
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