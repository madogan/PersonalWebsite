import Link from 'next/link'
import { MotifBackdrop } from '@/components/motifs/motif-backdrop'

export default function NotFound() {
  return (
    <div className="relative flex min-h-[60vh] flex-col items-center justify-center overflow-hidden py-20 text-center">
      <MotifBackdrop
        id="M14-b"
        animated
        className="pointer-events-none absolute inset-0 opacity-30"
      />
      <div className="terminal-wrap relative z-10">
        <p className="font-mono text-sm text-gold">{'// 404'}</p>
        <h1 className="mt-4 font-mono text-4xl text-neon">Sayfa bulunamadı</h1>
        <p className="mt-4 font-mono text-sm text-muted">
          Aradığınız yol bu terminalde tanımlı değil.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block border border-neon px-4 py-2 font-mono text-sm text-neon hover:bg-neon/10"
        >
          ./home
        </Link>
      </div>
    </div>
  )
}