import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="terminal-wrap flex min-h-[50vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-sm text-gold">{'// 404'}</p>
      <h1 className="mt-4 font-mono text-4xl text-neon">Sayfa bulunamadı</h1>
      <p className="mt-4 font-mono text-sm text-muted">
        Aradığınız yol bu terminalde tanımlı değil.
      </p>
      <Link
        href="/"
        className="mt-8 border border-neon px-4 py-2 font-mono text-sm text-neon hover:bg-neon/10"
      >
        ./home
      </Link>
    </div>
  )
}