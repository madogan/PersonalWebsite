import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="kervan-wrap flex min-h-[60vh] flex-col items-start justify-center py-20">
      <p className="text-kick font-semibold uppercase tracking-[0.2em] text-turquoise">
        404
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight">
        Sayfa bulunamadı
      </h1>
      <p className="mt-4 max-w-md text-muted">
        Aradığınız sayfa taşınmış veya hiç var olmamış olabilir.
      </p>
      <Link
        href="/"
        className="kervan-text-link mt-8 inline-block rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-turquoise"
      >
        Ana sayfaya dön
      </Link>
    </div>
  )
}