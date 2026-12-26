import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

interface PageProps {
  title: string
  children: ReactNode
  className?: string
}

/** Coluna central de uma tela. O título também vai para a aba do navegador. */
export function Page({ title, children, className }: PageProps) {
  return (
    <div className={cn('mx-auto flex min-h-dvh w-full max-w-[560px] flex-col', className)}>
      <title>{`${title} | JackedApp`}</title>
      {children}
    </div>
  )
}

export function PageBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <main className={cn('flex flex-1 flex-col gap-3.5 px-4 pt-3.5 pb-5', className)}>
      {children}
    </main>
  )
}

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="-ml-2.5 flex size-11 items-center justify-center rounded-lg"
    >
      <ChevronLeft aria-hidden className="size-7" strokeWidth={2.4} />
    </Link>
  )
}

interface BackHeaderProps {
  to: string
  label: string
  title: string
}

export function BackHeader({ to, label, title }: BackHeaderProps) {
  return (
    <header className="px-5 pt-3 pb-1">
      <BackLink to={to} label={label} />
      <h1 className="mt-1 display text-[40px] leading-[1.05]">{title}</h1>
    </header>
  )
}
