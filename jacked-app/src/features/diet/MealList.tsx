import { AnimatePresence, motion } from 'motion/react'
import type { Meal } from '@/api/types'
import { timeOf } from '@/lib/dates'
import { formatNumber } from '@/lib/format'
import { mealName } from './meals'

function MealRow({ meal }: { meal: Meal }) {
  return (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted">
          {mealName(meal.meal_type)}, {timeOf(meal.created_at)}
        </span>
        <span className="mt-0.5 block text-[17px] leading-tight font-semibold">
          {meal.description}
        </span>
      </span>
      <span className="flex-none text-right">
        <span className="block text-[15px] font-semibold text-weight">
          {formatNumber(meal.grams)} g
        </span>
        <span className="mt-0.5 block display text-2xl leading-tight text-kcal">
          {formatNumber(meal.kcal)}{' '}
          <span className="font-sans text-sm font-medium text-ink">kcal</span>
        </span>
      </span>
    </>
  )
}

interface MealListProps {
  meals: Meal[]
  /** Com ele, cada comida abre os detalhes ao toque. */
  onSelect?: (meal: Meal) => void
}

export function MealList({ meals, onSelect }: MealListProps) {
  const rowClass = 'flex w-full gap-3.5 py-3.5 text-left'
  return (
    <ol>
      <AnimatePresence initial={false}>
        {meals.map((meal) => (
          <motion.li
            key={meal.id}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t-[1.5px] border-divider first:border-t-0"
          >
            {onSelect ? (
              <button type="button" onClick={() => onSelect(meal)} className={rowClass}>
                <MealRow meal={meal} />
              </button>
            ) : (
              <div className={rowClass}>
                <MealRow meal={meal} />
              </div>
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  )
}
