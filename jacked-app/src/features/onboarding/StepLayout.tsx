import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useSession } from '@/auth/session'
import { Button, ButtonLink } from '@/components/ui/Button'
import { STEPS, SUMMARY, stepPath, type StepSlug } from './steps'
import { useOnboardingDraft } from '@/stores/onboardingDraft'

interface StepLayoutProps {
  step: Exclude<StepSlug, typeof SUMMARY>
  title: string
  description: string
  /** O que falta responder, mostrado enquanto o botão Próximo está desligado. */
  hint?: string
  children: ReactNode
}

export function StepLayout({ step, title, description, hint, children }: StepLayoutProps) {
  const navigate = useNavigate()
  const editing = useSession((state) => state.user?.profile != null)
  const index = STEPS.findIndex(({ slug }) => slug === step)
  const complete = useOnboardingDraft((draft) => STEPS[index]?.isComplete(draft) ?? false)
  const previous = STEPS[index - 1]
  const next = STEPS[index + 1]?.slug ?? SUMMARY

  return (
    <div className="flex flex-1 flex-col">
      <header className="px-5 pt-3 pb-1">
        <div className="flex min-h-11 items-center justify-between">
          <span className="text-[17px] font-semibold">JackedApp</span>
          <span className="text-base font-semibold text-muted">
            Passo {index + 1} de {STEPS.length}
          </span>
        </div>
        <div aria-hidden className="mt-1.5 mb-5.5 flex gap-1">
          {STEPS.map(({ slug }, position) => (
            <span key={slug} className="h-1.5 flex-1 overflow-hidden rounded-[3px] bg-inner">
              <motion.span
                className="block h-full origin-left rounded-[3px] bg-accent"
                initial={{ scaleX: position < index ? 1 : 0 }}
                animate={{ scaleX: position <= index ? 1 : 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </span>
          ))}
        </div>
        <h1 className="display text-[40px] leading-[1.05]">{title}</h1>
        <p className="mt-2 text-[17px] leading-snug text-muted">{description}</p>
      </header>
      <main className="flex flex-1 flex-col gap-3.5 px-4 pt-5 pb-4">
        {children}
        <footer className="sticky bottom-0 z-10 -mx-4 mt-auto bg-bg px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {!complete && hint && (
            <p role="status" className="mb-2.5 text-center text-base text-muted">
              {hint}
            </p>
          )}
          <div className="flex gap-2.5">
            {previous && (
              <ButtonLink variant="secondary" to={stepPath(previous.slug)} className="flex-1">
                <ChevronLeft aria-hidden className="size-5" strokeWidth={2.4} />
                Anterior
              </ButtonLink>
            )}
            {!previous && editing && (
              <ButtonLink variant="secondary" to="/" className="flex-1">
                Cancelar
              </ButtonLink>
            )}
            <Button
              disabled={!complete}
              onClick={() => void navigate(stepPath(next))}
              className="flex-1"
            >
              Próximo
              <ChevronRight aria-hidden className="size-5" strokeWidth={2.4} />
            </Button>
          </div>
        </footer>
      </main>
    </div>
  )
}
