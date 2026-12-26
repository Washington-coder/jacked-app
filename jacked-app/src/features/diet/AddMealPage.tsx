import { useDietToday } from '@/api/queries'
import { QueryState } from '@/components/QueryState'
import { ChoiceChips } from '@/components/ui/ChoiceChips'
import { BackHeader, Page, PageBody } from '@/components/ui/Page'
import { Segmented } from '@/components/ui/Segmented'
import { useMealDraft, type EntryMode } from '@/stores/mealDraft'
import { ItemsEntry } from './ItemsEntry'
import { MEAL_TYPES } from './meals'
import { PlateEntry } from './PlateEntry'

const MODES: { value: EntryMode; label: string }[] = [
  { value: 'prato', label: 'Prato inteiro' },
  { value: 'itens', label: 'Item por item' },
]

/** Duas formas de registrar: descrever o prato e o peso total, ou cada comida com o seu peso. */
export function AddMealPage() {
  const diet = useDietToday()
  const { mode, mealType, update } = useMealDraft()
  return (
    <Page title="Adicionar comida">
      <BackHeader to="/dieta" label="Voltar para a dieta" title="O que você comeu?" />
      <QueryState query={diet}>
        {(data) => (
          <PageBody>
            <ChoiceChips
              label="Refeição"
              options={MEAL_TYPES}
              value={mealType}
              onChange={(value) => update({ mealType: value })}
            />
            <Segmented
              label="Como registrar"
              options={MODES}
              value={mode}
              onChange={(value) => update({ mode: value })}
            />
            {mode === 'prato' ? (
              <PlateEntry aiEnabled={data.ai_enabled} />
            ) : (
              <ItemsEntry diet={data} />
            )}
          </PageBody>
        )}
      </QueryState>
    </Page>
  )
}
