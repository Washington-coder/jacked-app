import { Repeat2, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useDeleteMeal } from '@/api/queries'
import type { Meal } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { formatNumber } from '@/lib/format'
import { useMealDraft } from '@/stores/mealDraft'
import { mealName } from './meals'

export function MealSheet({ meal, onClose }: { meal: Meal | null; onClose: () => void }) {
  const navigate = useNavigate()
  const remove = useDeleteMeal()
  return (
    <Sheet
      open={meal !== null}
      onOpenChange={(open) => !open && onClose()}
      title={meal?.description ?? ''}
      description={
        meal && (
          <>
            {mealName(meal.meal_type)},{' '}
            <span className="font-semibold text-weight">{formatNumber(meal.grams)} g</span>,{' '}
            <span className="font-semibold text-kcal">{formatNumber(meal.kcal)} kcal</span>
          </>
        )
      }
    >
      {meal && (
        <>
          <Button
            variant="secondary"
            onClick={() => {
              const draft = useMealDraft.getState()
              draft.reset()
              draft.update({ description: meal.description, grams: meal.grams })
              void navigate('/dieta/adicionar')
            }}
          >
            <Repeat2 aria-hidden className="size-5" />
            Comer de novo
          </Button>
          <Button
            variant="danger"
            loading={remove.isPending}
            onClick={() =>
              remove.mutate(
                { params: { path: { meal_id: meal.id } } },
                {
                  onSuccess: () => {
                    toast.success('Comida excluída')
                    onClose()
                  },
                },
              )
            }
          >
            <Trash2 aria-hidden className="size-5" />
            Excluir comida
          </Button>
        </>
      )}
    </Sheet>
  )
}
