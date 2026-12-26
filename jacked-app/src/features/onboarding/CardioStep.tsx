import { Check } from 'lucide-react'
import { useCatalog } from '@/api/queries'
import { CardioIcon } from '@/components/CardioIcon'
import { QueryState } from '@/components/QueryState'
import { cn } from '@/lib/cn'
import { toggle, useOnboardingDraft } from '@/stores/onboardingDraft'
import { StepLayout } from './StepLayout'

export function CardioStep() {
  const catalog = useCatalog()
  const { cardios, noCardio, update } = useOnboardingDraft()
  return (
    <StepLayout
      step="cardio"
      title="Quais cardios interessam você?"
      description="O que você escolher aparece na página de treino."
      hint="Escolha um cardio ou nenhum"
    >
      <QueryState query={catalog}>
        {({ cardios: options }) => (
          <div role="group" aria-label="Cardios" className="grid grid-cols-2 gap-2.5">
            {options.map(({ slug, name }) => {
              const selected = cardios.includes(slug)
              return (
                <button
                  key={slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update({ cardios: toggle(cardios, slug), noCardio: false })}
                  className={cn(
                    'flex min-h-29 flex-col justify-between rounded-2xl border-2 p-3.5 text-left transition duration-200 active:scale-[0.98]',
                    selected ? 'border-accent bg-brand' : 'border-card bg-card hover:border-line',
                  )}
                >
                  <span className="flex items-start justify-between">
                    <CardioIcon slug={slug} className="size-10" />
                    <span
                      aria-hidden
                      className={cn(
                        'flex size-7 items-center justify-center rounded-full border-2 transition-colors',
                        selected ? 'border-white bg-white text-brand' : 'border-outline',
                      )}
                    >
                      {selected && <Check className="size-4" strokeWidth={3.4} />}
                    </span>
                  </span>
                  <span className="text-[17px] leading-tight font-semibold">{name}</span>
                </button>
              )
            })}
          </div>
        )}
      </QueryState>
      <button
        type="button"
        aria-pressed={noCardio}
        onClick={() => update({ noCardio: !noCardio, cardios: [] })}
        className={cn(
          'min-h-14 rounded-[14px] border-2 px-3.5 text-[17px] font-semibold transition duration-200 active:scale-[0.98]',
          noCardio ? 'border-accent bg-brand' : 'border-line hover:border-outline',
        )}
      >
        Não quero cardio agora
      </button>
    </StepLayout>
  )
}
