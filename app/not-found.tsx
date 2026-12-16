import Link from 'next/link'
import { MotifBackdrop } from '@/components/motifs/motif-backdrop'

export default function NotFound() {
  return (
    <div className="relative flex min-h-[60vh] flex-col items-center justify-center overflow-hidden py-20 text-center">
      <MotifBackdrop
        id="M14-b"
        animated
        className="pointer-events-none absolute inset-x-0 top-0 h-40 opacity-20 md:h-52"
      />
      <div className="terminal-wrap relative z-10">
        <p className="text-meta text-gold">{'// 404'}</p>
        <h1 className="mt-4 font-display text-4xl text-neon">Sayfa bulunamadı</h1>
        <p className="mt-4 font-sans text-base text-muted md:text-[17px]">
          Aradığınız yol bu terminalde tanımlı değil.
        </p>
        <Link
          href="/"
          className="text-meta mt-8 inline-block border border-neon px-4 py-2 text-neon hover:bg-neon/10"
        >
          ./home
        </Link>
      </div>
    </div>
  )
}