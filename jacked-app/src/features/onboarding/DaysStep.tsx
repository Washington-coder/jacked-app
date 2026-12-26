import { Check } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { WEEKDAYS } from '@/lib/dates'
import { capitalize, joinList, plural } from '@/lib/format'
import { toggle, useOnboardingDraft } from '@/stores/onboardingDraft'
import { StepLayout } from './StepLayout'

function describe(days: number[]) {
  if (days.length === 0) return 'Nenhum dia escolhido.'
  if (days.length === 7) return 'Você treina todos os dias, sem folga.'
  const names = WEEKDAYS.filter((_, index) => days.includes(index)).map((day) => day.long)
  return `Você treina ${joinList(names)}.`
}

export function DaysStep() {
  const { trainingDays, update } = useOnboardingDraft()
  const count = trainingDays.length
  return (
    <StepLayout
      step="dias"
      title="Quando você vai treinar?"
      description="Toque nos dias em que você quer treinar."
      hint="Escolha pelo menos um dia"
    >
      <section className="rounded-2xl bg-card px-2.5 pt-4.5 pb-5">
        <h2 className="mx-2 mb-3.5 text-[17px] font-semibold">Dias de treino</h2>
        <div role="group" aria-label="Dias de treino" className="flex gap-1">
          {WEEKDAYS.map(({ short, long }, index) => {
            const selected = trainingDays.includes(index)
            return (
              <button
                key={long}
                type="button"
                aria-label={capitalize(long)}
                aria-pressed={selected}
                onClick={() =>
                  update({ trainingDays: toggle(trainingDays, index).sort((a, b) => a - b) })
                }
                className={cn(
                  'flex min-w-0 flex-1 flex-col items-center gap-2 text-[15px] font-semibold transition-colors',
                  selected ? 'text-ink' : 'text-muted',
                )}
              >
                {short}
                <span
                  className={cn(
                    'flex aspect-square w-full max-w-[46px] items-center justify-center rounded-full border-2 transition-colors duration-200',
                    selected ? 'border-accent bg-brand' : 'border-outline',
                  )}
                >
                  <AnimatePresence initial={false}>
                    {selected && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: 'spring', bounce: 0.4, duration: 0.35 }}
                      >
                        <Check aria-hidden className="size-5 text-white" strokeWidth={3} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
              </button>
            )
          })}
        </div>
        <p aria-live="polite" className="mx-2 mt-4.5 min-h-18 text-[17px] leading-snug">
          {count > 0 && (
            <strong className="block font-semibold">
              {count} {plural(count, 'vez', 'vezes')} por semana
            </strong>
          )}
          {describe(trainingDays)}
        </p>
      </section>
    </StepLayout>
  )
}
