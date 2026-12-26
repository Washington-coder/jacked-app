import { motion } from 'motion/react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { cn } from '@/lib/cn'
import { compactDate, shortDate, shortDateWithYear } from '@/lib/dates'
import { clamp, formatKg } from '@/lib/format'
import { buildScale, nearestIndex, type ChartPoint } from './chartScale'

const WIDTH = 330

interface LineChartProps {
  label: string
  points: ChartPoint[]
  start: string
  end: string
  selected: number
  onSelect: (index: number) => void
  format: (value: number) => string
  height: number
  /** Cores para o fundo azul ou para o cartão escuro. */
  tone: 'brand' | 'card'
}

/** Linha com um ponto escolhido por toque, arraste ou pelas setas do teclado. */
export function LineChart({
  label,
  points,
  start,
  end,
  selected,
  onSelect,
  format,
  height,
  tone,
}: LineChartProps) {
  const point = points[selected]
  if (!point) return null

  const scale = buildScale(points, start, end, { width: WIDTH, height, left: 40, right: 12, y: 14 })
  const xs = points.map(({ date }) => scale.x(date))
  const path = points
    .map(({ value }, i) => `${i ? 'L' : 'M'}${xs[i]?.toFixed(1)} ${scale.y(value).toFixed(1)}`)
    .join('')
  const onBrand = tone === 'brand'
  const edgeDate = crossesYears(start, end) ? shortDateWithYear : shortDate

  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    onSelect(nearestIndex(xs, ((event.clientX - box.left) / box.width) * WIDTH))
  }

  const move = (event: KeyboardEvent) => {
    const targets: Partial<Record<string, number>> = {
      ArrowLeft: selected - 1,
      ArrowRight: selected + 1,
      Home: 0,
      End: points.length - 1,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault()
    onSelect(clamp(target, 0, points.length - 1))
  }

  return (
    <div>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={points.length - 1}
        aria-valuenow={selected}
        aria-valuetext={`${compactDate(point.date)}: ${format(point.value)}`}
        onKeyDown={move}
        onPointerDown={pick}
        onPointerMove={(event) => {
          if (event.pointerType === 'mouse' || event.buttons > 0) pick(event)
        }}
        className="relative cursor-pointer touch-pan-y rounded-lg"
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${height}`}
          aria-hidden
          className={cn('block w-full overflow-visible', onBrand ? 'text-white' : 'text-accent')}
        >
          {scale.ticks.map((tick) => (
            <g key={tick}>
              <path
                d={`M40 ${scale.y(tick)}H326`}
                className={onBrand ? 'stroke-accent' : 'stroke-divider'}
              />
              <text
                x={0}
                y={scale.y(tick)}
                dominantBaseline="middle"
                className={cn('text-[12px]', onBrand ? 'fill-white' : 'fill-muted')}
              >
                {formatKg(tick)}
              </text>
            </g>
          ))}
          <motion.path
            key={path}
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth={points.length > 60 ? 2 : 3}
            strokeLinejoin="round"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
          <path
            d={`M${scale.x(point.date)} ${scale.y(point.value)}V${height - 14}`}
            stroke="currentColor"
            strokeWidth={1.5}
            strokeDasharray="3 4"
          />
          <circle
            cx={scale.x(point.date)}
            cy={scale.y(point.value)}
            r={7}
            fill="currentColor"
            strokeWidth={3}
            className={onBrand ? 'stroke-brand' : 'stroke-card'}
          />
        </svg>
      </div>
      <div
        aria-hidden
        className={cn(
          'mt-1.5 flex justify-between pl-[10%] text-[13px]',
          onBrand ? 'text-white' : 'text-muted',
        )}
      >
        <span>{edgeDate(start)}</span>
        <span>{edgeDate(end)}</span>
      </div>
    </div>
  )
}

const crossesYears = (start: string, end: string) => start.slice(0, 4) !== end.slice(0, 4)
