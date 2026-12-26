import { create } from 'zustand'
import type { Estimate, EstimatedItem, MealType } from '@/api/types'

export type EntryMode = 'prato' | 'itens'

export interface FoodRow {
  id: string
  name: string
  grams: number
}

interface MealDraftData {
  mode: EntryMode
  mealType: MealType
  description: string
  grams: number
  rows: FoodRow[]
  estimate: Estimate | null
}

interface MealDraft extends MealDraftData {
  update: (data: Partial<MealDraftData>) => void
  setItemGrams: (index: number, grams: number) => void
  reset: () => void
}

export const newRow = (): FoodRow => ({ id: crypto.randomUUID(), name: '', grams: 100 })

function mealTypeForHour(hour: number): MealType {
  if (hour >= 4 && hour < 11) return 'cafe'
  if (hour >= 11 && hour < 15) return 'almoco'
  if (hour >= 15 && hour < 18) return 'lanche'
  return 'jantar'
}

const empty = (): MealDraftData => ({
  mode: 'prato',
  mealType: mealTypeForHour(new Date().getHours()),
  description: '',
  grams: 400,
  rows: [newRow()],
  estimate: null,
})

const withGrams = (item: EstimatedItem, grams: number): EstimatedItem => ({ ...item, grams })

/** A comida que está sendo registrada, dividida entre a tela de descrição e a de resultado. */
export const useMealDraft = create<MealDraft>()((set) => ({
  ...empty(),
  update: (data) => set(data),
  setItemGrams: (index, grams) =>
    set(({ estimate }) =>
      estimate
        ? {
            estimate: {
              ...estimate,
              items: estimate.items.map((item, i) => (i === index ? withGrams(item, grams) : item)),
            },
          }
        : {},
    ),
  reset: () => set(empty()),
}))
