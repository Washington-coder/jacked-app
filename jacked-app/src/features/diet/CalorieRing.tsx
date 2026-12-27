import { motion } from 'motion/react'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'

interface CalorieRingProps {
  /** Já comido hoje, antes desta comida. */
  eaten: number
  /** Esta comida. */
  meal: number
  goal: number
  caption: string
  size: 'md' | 'lg'
}

/** Anel da meta do dia, com as calorias desta comida no centro. */
export function CalorieRing({ eaten, meal, goal, caption, size }: CalorieRingProps) {
  const width = size === 'lg' ? 16 : 18
  const radius = 116 - width / 2 - 2
  const eatenShare = Math.min(eaten / goal, 1)
  const mealShare = Math.min(meal / goal, 1 - eatenShare)
  const transition = { duration: 0.6, ease: 'easeOut' } as const
  const circle = { cx: 116, cy: 116, r: radius, fill: 'none', strokeWidth: width }
  return (
    <div className={cn('relative flex-none', size === 'lg' ? 'size-58' : 'size-35')}>
      <svg viewBox="0 0 232 232" aria-hidden className="block size-full -rotate-90">
        <circle {...circle} className="stroke-brand-deep" />
        <motion.circle
          {...circle}
          className="stroke-link"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: eatenShare, opacity: eatenShare > 0 ? 1 : 0 }}
          transition={transition}
        />
        <motion.circle
          {...circle}
          className="stroke-white"
          initial={{ pathLength: 0, pathOffset: eatenShare }}
          animate={{
            pathLength: mealShare,
            pathOffset: eatenShare,
            opacity: mealShare > 0 ? 1 : 0,
          }}
          transition={transition}
        />
      </svg>
      <p
        aria-live="polite"
        className={cn(
          'absolute inset-0 flex flex-col items-center justify-center',
          size === 'lg' ? 'gap-2' : 'gap-1',
        )}
      >
        <span
          className={cn(
            'display text-kcal',
            size === 'lg' ? 'text-[88px]' : 'text-[50px]',
            'leading-[0.85]',
          )}
        >
          <AnimatedNumber value={meal} />
        </span>
        <span className={cn('font-medium', size === 'lg' ? 'text-[17px]' : 'text-[15px]')}>
          {caption}
        </span>
      </p>
    </div>
  )
}

function LegendItem({ value, label, dot }: { value: number; label: string; dot: string }) {
  return (
    <div>
      <p className="display text-[28px] leading-none text-kcal">{formatNumber(value)}</p>
      <p className="mt-1 flex items-center gap-2 text-[15px]">
        <span aria-hidden className={cn('size-[11px] rounded-full', dot)} />
        {label}
      </p>
    </div>
  )
}

export function CalorieLegend({
  eaten,
  meal,
  goal,
  className,
}: Pick<CalorieRingProps, 'eaten' | 'meal' | 'goal'> & { className?: string }) {
  const left = goal - eaten - meal
  return (
    <div className={cn('flex', className)}>
      <LegendItem value={eaten} label="já comeu hoje" dot="bg-link" />
      <LegendItem
        value={Math.abs(left)}
        label={left >= 0 ? 'restam depois' : 'acima da meta'}
        dot="border-[1.5px] border-link bg-brand-deep"
      />
    </div>
  )
}
