'use client'

export default function Error({
  error: _error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="terminal-wrap flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-sm text-gold">{'// err_fatal'}</p>
      <h1 className="mt-4 font-mono text-2xl text-display">
        Beklenmeyen bir hata oluştu
      </h1>
      <p className="mt-4 max-w-md font-mono text-sm text-muted">
        Üzgünüz, sayfa yüklenirken bir sorun oluştu. Lütfen tekrar deneyin.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 border border-neon bg-panel px-4 py-2 font-mono text-sm text-neon hover:bg-neon/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-neon"
      >
        ./retry
      </button>
    </div>
  )
}