import { Check, ChevronLeft, Pencil } from 'lucide-react'
import { useCatalog, useSaveOnboarding } from '@/api/queries'
import { useSession } from '@/auth/session'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { WEEKDAYS } from '@/lib/dates'
import { capitalize, joinList, plural } from '@/lib/format'
import { useLeave } from '@/lib/useLeave'
import { useOnboardingDraft } from '@/stores/onboardingDraft'
import { GOALS, SEXES } from './labels'
import { stepPath, toOnboardingInput, type StepSlug } from './steps'

function SummaryRow({ label, value, step }: { label: string; value: string; step: StepSlug }) {
  return (
    <li className="flex items-center gap-3 border-t-[1.5px] border-divider py-3.5 first:border-t-0">
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted">{label}</p>
        <p className="mt-0.5 text-[17px] leading-tight font-semibold">{value}</p>
      </div>
      <ButtonLink
        variant="secondary"
        to={stepPath(step)}
        aria-label={`Editar ${label.toLowerCase()}`}
        className="min-h-11 w-auto flex-none gap-1.5 px-3.5 text-[15px]"
      >
        <Pencil aria-hidden className="size-4" />
        Editar
      </ButtonLink>
    </li>
  )
}

export function SummaryStep() {
  const leave = useLeave()
  const answers = useOnboardingDraft()
  const editing = useSession((state) => state.user?.profile != null)
  const { exercises, cardios } = useCatalog()
  const save = useSaveOnboarding()

  const { trainingDays, favorites } = answers
  const goal = GOALS.find(({ value }) => value === answers.goal)?.name ?? ''
  const sex = SEXES.find(({ value }) => value === answers.sex)?.name ?? ''
  const groups = new Set(favorites.map((slug) => exercises.get(slug)?.group)).size
  const days = WEEKDAYS.filter((_, index) => trainingDays.includes(index))

  const finish = () =>
    save.mutate(
      { body: toOnboardingInput(answers) },
      { onSuccess: () => leave('/', answers.reset) },
    )

  return (
    <div className="flex flex-1 flex-col">
      <header className="bg-brand px-5 pt-7 pb-6 text-white">
        <h1 className="display text-[44px] leading-none break-words">
          Tudo pronto, {answers.name.trim()}
        </h1>
        <div className="mt-4.5 rounded-2xl bg-brand-deep px-3 pt-5 pb-4.5 text-center">
          <p>
            <span className="block display text-[84px] leading-[0.85]">
              <AnimatedNumber value={trainingDays.length} />
            </span>
            <span className="mt-2.5 block text-[17px] font-semibold">
              {plural(trainingDays.length, 'treino', 'treinos')} por semana
            </span>
          </p>
          <ul className="mt-4.5 flex gap-1.5">
            {WEEKDAYS.map(({ short, long }, index) => {
              const selected = trainingDays.includes(index)
              return (
                <li key={long} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                  <span aria-hidden className="text-sm font-medium">
                    {short}
                  </span>
                  <span
                    role="img"
                    aria-label={`${long}, ${selected ? 'treino' : 'sem treino'}`}
                    className={cn(
                      'flex aspect-square w-full max-w-[38px] items-center justify-center rounded-full border-2',
                      selected ? 'border-white bg-white text-brand' : 'border-accent',
                    )}
                  >
                    {selected && <Check aria-hidden className="size-4" strokeWidth={3.4} />}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-3.5 px-4 pt-3.5 pb-4">
        <Card className="px-4.5 py-1.5">
          <ul>
            <SummaryRow label="Objetivo" value={goal} step="objetivo" />
            <SummaryRow
              label="Sobre você"
              value={
                answers.sex === 'nao-informado'
                  ? `${answers.age} anos`
                  : `${answers.age} anos, ${sex.toLowerCase()}`
              }
              step="sobre-voce"
            />
            <SummaryRow
              label="Dias de treino"
              value={capitalize(joinList(days.map(({ short }) => short.toLowerCase())))}
              step="dias"
            />
            <SummaryRow
              label="Exercícios favoritos"
              value={
                favorites.length === 0
                  ? 'Nenhum, o app escolhe por você'
                  : `${favorites.length} ${plural(favorites.length, 'exercício', 'exercícios')} em ${groups} ${plural(groups, 'grupo', 'grupos')}`
              }
              step="exercicios"
            />
            <SummaryRow
              label="Cardio"
              value={
                answers.cardios.length === 0
                  ? 'Sem cardio por enquanto'
                  : capitalize(
                      joinList(
                        answers.cardios.map((slug) => (cardios.get(slug) ?? slug).toLowerCase()),
                      ),
                    )
              }
              step="cardio"
            />
          </ul>
        </Card>
        <footer className="mt-auto flex gap-2.5 pt-2">
          <ButtonLink variant="secondary" to={stepPath('cardio')} className="flex-1">
            <ChevronLeft aria-hidden className="size-5" strokeWidth={2.4} />
            Anterior
          </ButtonLink>
          <Button loading={save.isPending} onClick={finish} className="flex-1">
            {editing ? 'Salvar plano' : 'Começar a treinar'}
          </Button>
        </footer>
      </main>
    </div>
  )
}
