import type { MealType } from '@/api/types'

export const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: 'cafe', label: 'Café' },
  { value: 'almoco', label: 'Almoço' },
  { value: 'lanche', label: 'Lanche' },
  { value: 'jantar', label: 'Jantar' },
]

const NAMES: Record<MealType, string> = {
  cafe: 'Café da manhã',
  almoco: 'Almoço',
  lanche: 'Lanche',
  jantar: 'Jantar',
}

export const mealName = (type: MealType) => NAMES[type]

/** Para frases como "Salvar no jantar". */
export const mealInText = (type: MealType) => NAMES[type].toLowerCase()

/** Arredonda 0,5 para cima, igual à API. */
export const kcalOf = (grams: number, kcalPer100g: number) =>
  Math.floor((grams * kcalPer100g + 50) / 100)

export const MAX_GRAMS = 3000
