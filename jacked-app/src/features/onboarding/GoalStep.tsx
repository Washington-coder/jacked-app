import { cn } from '@/lib/cn'
import { useOnboardingDraft } from '@/stores/onboardingDraft'
import { GOALS } from './labels'
import { StepLayout } from './StepLayout'

export function GoalStep() {
  const { goal, update } = useOnboardingDraft()
  return (
    <StepLayout
      step="objetivo"
      title="Qual é o seu objetivo?"
      description="Seu plano de treino e a dieta partem daqui."
      hint="Escolha uma opção"
    >
      <div role="group" aria-label="Objetivo" className="flex flex-col gap-3">
        {GOALS.map(({ value, name, description, icon: Icon }) => {
          const selected = value === goal
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => update({ goal: value })}
              className={cn(
                'flex min-h-32 items-center gap-4 rounded-2xl border-2 p-4.5 text-left transition duration-200 active:scale-[0.98]',
                selected ? 'border-accent bg-brand' : 'border-card bg-card hover:border-line',
              )}
            >
              <span
                className={cn(
                  'flex size-15 flex-none items-center justify-center rounded-[14px] transition-colors',
                  selected ? 'bg-brand-deep' : 'bg-inner',
                )}
              >
                <Icon aria-hidden className="size-8" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block display text-[30px] leading-none">{name}</span>
                <span
                  className={cn('mt-1.5 block text-base leading-snug', !selected && 'text-muted')}
                >
                  {description}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </StepLayout>
  )
}
