import { cn } from '@/lib/utils'

/** Shared square control styling for header theme toggle, mobile menu, etc. */
export const headerIconButtonClassName = cn(
  'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
  'border border-grid bg-panel font-mono',
  'transition-all duration-200 focus:outline-none',
  'focus-visible:ring-2 focus-visible:ring-neon focus-visible:ring-offset-2 focus-visible:ring-offset-background'
)