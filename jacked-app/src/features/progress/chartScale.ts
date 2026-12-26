import { daysBetween } from '@/lib/dates'

export interface ChartPoint {
  date: string
  value: number
}

interface Size {
  width: number
  height: number
  left: number
  right: number
  y: number
}

/** Passo "redondo" para a escala: 1, 2, 5, 10, 20, 50... */
function niceStep(range: number) {
  const power = 10 ** Math.floor(Math.log10(range))
  const fraction = range / power
  if (fraction <= 1) return power
  if (fraction <= 2) return 2 * power
  if (fraction <= 5) return 5 * power
  return 10 * power
}

export function buildScale(points: ChartPoint[], start: string, end: string, size: Size) {
  const values = points.map((point) => point.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const step = niceStep((max - min || 2) / 2)
  const low = Math.floor(min / step) * step
  const high = Math.max(Math.ceil(max / step) * step, low + step)
  const span = Math.max(daysBetween(start, end), 1)
  const innerWidth = size.width - size.left - size.right

  const x = (date: string) => size.left + (daysBetween(start, date) / span) * innerWidth
  const y = (value: number) =>
    size.height - size.y - ((value - low) / (high - low)) * (size.height - 2 * size.y)

  return { x, y, ticks: [low, (low + high) / 2, high] }
}

/** O ponto mais perto de uma posição horizontal do gráfico. */
export function nearestIndex(positions: number[], target: number) {
  return positions.reduce(
    (best, position, index) =>
      Math.abs(position - target) < Math.abs((positions[best] ?? Infinity) - target) ? index : best,
    0,
  )
}
