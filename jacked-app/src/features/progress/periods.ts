import type { Period } from '@/api/types'

export const PERIODS: { value: Period; label: string }[] = [
  { value: '1m', label: '1 mês' },
  { value: '3m', label: '3 meses' },
  { value: '6m', label: '6 meses' },
  { value: '1y', label: '1 ano' },
  { value: '2y', label: '2 anos' },
]

export const periodLabel = (period: Period) =>
  PERIODS.find(({ value }) => value === period)?.label ?? ''

/** Verde quando subiu, vermelho quando caiu. */
export function trendColor(value: number, surface: 'brand' | 'card') {
  if (value > 0) return surface === 'brand' ? 'text-good-on-brand' : 'text-good'
  if (value < 0) return surface === 'brand' ? 'text-bad-on-brand' : 'text-bad'
  return surface === 'brand' ? 'text-white' : 'text-ink'
}
