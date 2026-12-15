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
      <div className="status-bar-scroll-wrap relative md:terminal-wrap">
        <div className="status-bar-scroll overflow-x-auto overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex h-9 min-w-max items-center gap-0 px-3 py-0 md:h-[34px] md:min-w-0 md:flex-wrap md:gap-y-1 md:px-0 md:py-2">
            <StatusSegment showDivider={false} className="text-neon">
              {data.domain}
            </StatusSegment>
            <StatusSegment label="yazı" value={String(data.postCount)} />
            <StatusSegment label="konum" value={data.location} />
            <StatusSegment
              label="rol"
              value={data.role}
              className="max-md:max-w-[10.5rem] max-md:truncate"
            />
            <StatusSegment
              label="son yayın"
              value={latest}
              className="hidden min-[380px]:inline-flex"
            />
            <StatusSegment label="yığın" value={data.stack} className="hidden md:inline" />
          </div>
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