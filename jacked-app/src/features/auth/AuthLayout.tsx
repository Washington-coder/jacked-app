import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { api } from '@/api/client'
import { WorkoutFigure } from '@/components/body/WorkoutFigure'
import { Page } from '@/components/ui/Page'
import { MUSCLE_GROUPS } from '@/lib/muscles'
import { GoogleButton } from './GoogleButton'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  const providers = api.useQuery('get', '/api/auth/providers', {}, { staleTime: Infinity })
  return (
    <Page title={title}>
      <header className="relative overflow-hidden rounded-b-3xl bg-brand px-5 pt-10 pb-7 text-white">
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="absolute top-5 right-4"
        >
          <WorkoutFigure groups={MUSCLE_GROUPS} className="h-[150px]" />
        </motion.div>
        <p className="text-[17px] font-semibold">JackedApp</p>
        <h1 className="mt-14 max-w-[8ch] display text-[56px] leading-[0.92]">{title}</h1>
        <p className="mt-2.5 text-[17px] leading-snug">{subtitle}</p>
      </header>
      <main className="flex flex-1 flex-col gap-4 px-4 pt-6 pb-6">
        {children}
        <div aria-hidden className="flex items-center gap-3 text-[15px] text-muted">
          <span className="h-px flex-1 bg-line" />
          ou
          <span className="h-px flex-1 bg-line" />
        </div>
        <GoogleButton enabled={providers.data?.google ?? false} />
        <p className="mt-auto pt-4 text-center text-base text-muted">{footer}</p>
      </main>
    </Page>
  )
}
