import { toast } from 'sonner'
import { useSaveMeal } from '@/api/queries'
import type { EstimatedItem } from '@/api/types'
import { formatNumber } from '@/lib/format'
import { useLeave } from '@/lib/useLeave'
import { useMealDraft } from '@/stores/mealDraft'

type Item = Pick<EstimatedItem, 'name' | 'grams' | 'kcal_per_100g'>

/** Salva a comida, volta para a dieta e limpa o rascunho. */
export function useSaveDraft() {
  const leave = useLeave()
  const { mutate, isPending } = useSaveMeal()

  const save = (description: string, items: Item[]) =>
    mutate(
      {
        body: {
          meal_type: useMealDraft.getState().mealType,
          description,
          items: items
            .filter((item) => item.grams > 0)
            .map(({ name, grams, kcal_per_100g }) => ({ name, grams, kcal_per_100g })),
        },
      },
      {
        onSuccess: (meal) => {
          toast.success(`${formatNumber(meal.kcal)} kcal registradas`)
          leave('/dieta', () => useMealDraft.getState().reset())
        },
      },
    )

  return { save, isPending }
}
