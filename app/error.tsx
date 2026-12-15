'use client'

export default function Error({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="kervan-wrap flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="text-kick font-semibold uppercase tracking-[0.2em] text-turquoise">
        Hata
      </p>
      <h1 className="mt-3 font-serif text-3xl tracking-tight">
        Beklenmeyen bir sorun oluştu
      </h1>
      <p className="mt-4 max-w-md text-muted">
        Üzgünüz, sayfa yüklenirken bir hata oluştu. Lütfen tekrar deneyin.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-kervan-sm border border-border bg-sand/50 px-4 py-2 font-semibold text-foreground transition-colors hover:bg-sand focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
      >
        Yeniden dene
      </button>
    </div>
  )
}