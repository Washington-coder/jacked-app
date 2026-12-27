import { useNavigate } from 'react-router'
import { useEstimatePlate, useRecentMeals } from '@/api/queries'
import { Button } from '@/components/ui/Button'
import { NumberField, Stepper } from '@/components/ui/Stepper'
import { clamp } from '@/lib/format'
import { useMealDraft } from '@/stores/mealDraft'
import { MAX_GRAMS } from './meals'
import { RecentMeals } from './RecentMeals'
import { SparkleIcon } from './SparkleIcon'

const STEP = 10

export function PlateEntry({ aiEnabled }: { aiEnabled: boolean }) {
  const navigate = useNavigate()
  const { description, grams, update } = useMealDraft()
  const recent = useRecentMeals()
  const estimate = useEstimatePlate()
  const ready = description.trim().length >= 2 && grams > 0

  const change = (delta: number) =>
    update({ grams: clamp(useMealDraft.getState().grams + delta, STEP, MAX_GRAMS) })

  return (
    <form
      className="flex flex-1 flex-col gap-3.5"
      onSubmit={(event) => {
        event.preventDefault()
        estimate.mutate(
          { body: { description: description.trim(), grams } },
          {
            onSuccess: (result) => {
              update({ estimate: result })
              void navigate('/dieta/calorias')
            },
          },
        )
      }}
    >
      <div>
        <label htmlFor="descricao" className="mb-1.5 ml-1 block text-base font-semibold">
          Descrição
        </label>
        <textarea
          id="descricao"
          rows={3}
          maxLength={300}
          value={description}
          onChange={(event) => update({ description: event.target.value })}
          placeholder="Ex.: arroz, feijão e frango grelhado"
          className="block w-full resize-y rounded-2xl bg-card p-4 text-[19px] leading-snug font-medium placeholder:text-muted"
        />
      </div>
      <div>
        <label htmlFor="peso" className="mb-1.5 ml-1 block text-base font-semibold">
          Peso do prato
        </label>
        <Stepper name="peso" onDown={() => change(-STEP)} onUp={() => change(STEP)}>
          <NumberField
            id="peso"
            digits={4}
            unit="g"
            className="text-weight"
            unitClassName="text-weight"
            value={grams}
            onChange={(value) => update({ grams: Math.min(value, MAX_GRAMS) })}
          />
        </Stepper>
      </div>
      {recent.data && recent.data.length > 0 && (
        <RecentMeals
          meals={recent.data}
          isPicked={(meal) => meal.description === description && meal.grams === grams}
          onPick={({ description, grams }) => update({ description, grams })}
        />
      )}
      <Button
        type="submit"
        disabled={!ready}
        loading={estimate.isPending}
        className="mt-auto flex-none"
      >
        {!estimate.isPending && aiEnabled && <SparkleIcon />}
        {aiEnabled ? 'Calcular calorias com IA' : 'Calcular calorias'}
      </Button>
    </form>
  )
}
