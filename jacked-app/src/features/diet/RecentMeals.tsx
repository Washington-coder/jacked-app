import { Check, Plus } from 'lucide-react'
import type { RecentMeal } from '@/api/types'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'

interface RecentMealsProps {
  meals: RecentMeal[]
  isPicked: (meal: RecentMeal) => boolean
  onPick: (meal: RecentMeal) => void
}

/** Tocar em uma comida preenche a descrição e o peso; a escolhida fica verde. */
export function RecentMeals({ meals, isPicked, onPick }: RecentMealsProps) {
  return (
    <section className="mt-1.5">
      <h2 className="mb-2.5 ml-1 text-base font-semibold">Comidas recentes</h2>
      <ul className="flex flex-col gap-2">
        {meals.map((meal) => {
          const picked = isPicked(meal)
          const Icon = picked ? Check : Plus
          return (
            <li key={meal.description}>
              <button
                type="button"
                aria-pressed={picked}
                onClick={() => onPick(meal)}
                className={cn(
                  'flex min-h-17 w-full items-center gap-3.5 rounded-2xl border-2 bg-card py-3 pr-4 pl-3.5 text-left transition duration-200 active:scale-[0.98]',
                  picked ? 'border-good' : 'border-card',
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    'flex size-[38px] flex-none items-center justify-center rounded-full border-2 transition-colors duration-200',
                    picked ? 'border-good bg-good text-bg' : 'border-link text-link',
                  )}
                >
                  <Icon className="size-4.5" strokeWidth={picked ? 3.4 : 2.4} />
                </span>
                <span className="min-w-0 flex-1 text-[17px] leading-tight font-semibold">
                  {meal.description}
                </span>
                <span className="flex-none display text-[26px] leading-none text-weight">
                  {formatNumber(meal.grams)}{' '}
                  <span className="font-sans text-[15px] font-medium text-muted">g</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
