import { getStatusBarData } from '@/lib/status-bar'

export function NeonStatusBar() {
  const data = getStatusBarData()
  const latest = data.latestPublishDate ?? '—'

  const segments: { label?: string; value: string }[] = [
    { value: data.domain },
    { label: 'rol', value: data.role },
    { label: 'konum', value: data.location },
    { label: 'yazı', value: String(data.postCount) },
    { label: 'son yayın', value: latest },
    { label: 'yığın', value: data.stack },
  ]

  return (
    <div
      className="border-b border-grid bg-panel/80 font-mono text-[11px] text-muted md:text-xs"
      role="status"
      aria-label="Site status"
    >
      <div className="terminal-wrap flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
        {segments.map((seg, i) => (
          <span key={`${seg.label ?? 'domain'}-${i}`} className="whitespace-nowrap">
            {i > 0 ? (
              <span className="mr-3 text-grid" aria-hidden>
                │
              </span>
            ) : null}
            {seg.label ? (
              <>
                <span className="text-neon/90">{seg.label}</span>
                <span className="text-foreground/85">: {seg.value}</span>
              </>
            ) : (
              <span className="text-neon">{seg.value}</span>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}