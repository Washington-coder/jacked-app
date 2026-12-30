import { Pencil } from 'lucide-react'
import { Navigate } from 'react-router'
import { useDietToday } from '@/api/queries'
import type { DietToday, Estimate } from '@/api/types'
import { QueryState } from '@/components/QueryState'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card, CardTitle } from '@/components/ui/Card'
import { BackLink, Page, PageBody } from '@/components/ui/Page'
import { RollingNumber } from '@/components/ui/RollingNumber'
import { StepButton } from '@/components/ui/Stepper'
import { clamp, formatNumber } from '@/lib/format'
import { useMealDraft } from '@/stores/mealDraft'
import { CalorieLegend, CalorieRing } from './CalorieRing'
import { kcalOf, MAX_GRAMS, mealInText } from './meals'
import { useSaveDraft } from './useSaveDraft'

function EstimateScreen({ estimate, diet }: { estimate: Estimate; diet: DietToday }) {
  const { mealType, setItemGrams } = useMealDraft()
  const { save, isPending } = useSaveDraft()
  const grams = estimate.items.reduce((sum, item) => sum + item.grams, 0)
  const kcal = estimate.items.reduce((sum, i) => sum + kcalOf(i.grams, i.kcal_per_100g), 0)
  const byAi = estimate.source === 'ia'
  const day = { eaten: diet.today.kcal, meal: kcal, goal: diet.kcal_goal }

  const change = (index: number, delta: number) => {
    const current = useMealDraft.getState().estimate?.items[index]
    if (current) setItemGrams(index, clamp(current.grams + delta, 0, MAX_GRAMS))
  }

  return (
    <>
      <header className="rounded-b-3xl bg-brand px-5 pt-3 pb-5.5 text-white">
        <BackLink to="/dieta/adicionar" label="Voltar para a descrição" />
        <h1 className="text-center text-lg font-semibold">
          {byAi ? 'Estimativa da IA' : 'Estimativa'} para o {mealInText(mealType)}
        </h1>
        <div className="mt-4 flex justify-center">
          <CalorieRing {...day} size="lg" caption={`kcal em ${formatNumber(grams)} g`} />
        </div>
        <CalorieLegend {...day} className="mt-4.5 justify-center gap-9 text-center" />
      </header>
      <PageBody>
        <Card className="pb-1.5">
          <CardTitle>Confira os pesos</CardTitle>
          <p className="mt-1 mb-1.5 text-[15px] leading-snug text-muted">
            {byAi
              ? `A IA dividiu os ${formatNumber(estimate.grams)} g entre os alimentos.`
              : `Dividimos os ${formatNumber(estimate.grams)} g usando uma tabela de alimentos.`}{' '}
            Se mudar um peso, as calorias mudam na hora.
          </p>
          <ul>
            {estimate.items.map((item, index) => (
              <li
                key={`${index}-${item.name}`}
                className="flex flex-col gap-2.5 border-t-[1.5px] border-divider py-3.5"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[17px] font-semibold">{item.name}</span>
                  <span className="flex-none display text-2xl leading-none text-kcal">
                    <RollingNumber value={kcalOf(item.grams, item.kcal_per_100g)} />{' '}
                    <span className="font-sans text-sm font-medium text-ink">kcal</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm leading-snug text-muted">
                    {item.kcal_per_100g} kcal em 100 g
                    {!item.recognized && (
                      <span className="block text-flame-3">Não conheço, usei uma média</span>
                    )}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <StepButton
                      size="md"
                      direction="down"
                      label={`Diminuir ${item.name}`}
                      disabled={item.grams === 0}
                      onStep={() => change(index, -10)}
                    />
                    <span
                      aria-live="polite"
                      className="w-16 text-center text-[17px] font-semibold text-weight"
                    >
                      <RollingNumber value={item.grams} /> g
                    </span>
                    <StepButton
                      size="md"
                      direction="up"
                      label={`Aumentar ${item.name}`}
                      onStep={() => change(index, 10)}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <Button
          loading={isPending}
          disabled={grams === 0}
          onClick={() => save(estimate.description, estimate.items)}
        >
          Salvar no {mealInText(mealType)}
        </Button>
        <ButtonLink variant="secondary" to="/dieta/adicionar">
          <Pencil aria-hidden className="size-5" />
          Corrigir descrição
        </ButtonLink>
      </PageBody>
    </>
  )
}

export function EstimatePage() {
  const diet = useDietToday()
  const estimate = useMealDraft((draft) => draft.estimate)
  if (!estimate) return <Navigate to="/dieta/adicionar" replace />
  return (
    <Page title="Calorias do prato">
      <QueryState query={diet}>
        {(data) => <EstimateScreen estimate={estimate} diet={data} />}
      </QueryState>
    </Page>
  )
}
