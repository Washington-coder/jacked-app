import { NumberField, Stepper } from '@/components/ui/Stepper'
import { TextField } from '@/components/ui/TextField'
import { cn } from '@/lib/cn'
import { clamp } from '@/lib/format'
import { useOnboardingDraft } from '@/stores/onboardingDraft'
import { SEXES } from './labels'
import { MAX_AGE, MIN_AGE } from './steps'
import { StepLayout } from './StepLayout'

export function AboutStep() {
  const { name, age, sex, update } = useOnboardingDraft()
  const changeAge = (delta: number) =>
    update({ age: clamp(useOnboardingDraft.getState().age + delta, MIN_AGE, MAX_AGE) })

  return (
    <StepLayout
      step="sobre-voce"
      title="Conte um pouco sobre você"
      description="A idade e o sexo ajudam a estimar suas calorias."
      hint={
        age > 0 && age < MIN_AGE
          ? `O app é para quem tem ${MIN_AGE} anos ou mais`
          : 'Preencha nome, idade e sexo'
      }
    >
      <div className="flex flex-col gap-5">
        <TextField
          label="Nome"
          autoComplete="given-name"
          placeholder="Como quer ser chamado"
          maxLength={80}
          value={name}
          onChange={(event) => update({ name: event.target.value })}
        />
        <div>
          <label htmlFor="idade" className="mb-1.5 ml-1 block text-base font-semibold">
            Idade
          </label>
          <Stepper name="idade" onDown={() => changeAge(-1)} onUp={() => changeAge(1)}>
            <NumberField
              id="idade"
              digits={2}
              unit="anos"
              value={age}
              onChange={(value) => update({ age: Math.min(value, MAX_AGE) })}
            />
          </Stepper>
        </div>
        <div role="group" aria-labelledby="sexo">
          <p id="sexo" className="mb-1.5 ml-1 text-base font-semibold">
            Sexo
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {SEXES.map((option) => {
              const selected = option.value === sex
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => update({ sex: option.value })}
                  className={cn(
                    'min-h-15 rounded-[14px] border-2 text-lg font-semibold transition duration-200 last:col-span-2 active:scale-[0.98]',
                    selected ? 'border-accent bg-brand' : 'border-card bg-card hover:border-line',
                  )}
                >
                  {option.name}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </StepLayout>
  )
}
