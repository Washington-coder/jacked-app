import { Dumbbell, HeartPulse, PersonStanding, Utensils, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import type { Dashboard } from '@/api/types'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Card, CardTitle } from '@/components/ui/Card'
import { cn } from '@/lib/cn'

type Commitment = Dashboard['commitment']
type Item = Commitment['items'][number]

interface ItemStyle {
  name: string
  icon: LucideIcon
  color: string
  /** O boneco do Lucide é menor que os outros ícones. */
  iconClass?: string
}

const STYLES: Record<Item['key'], ItemStyle> = {
  training: { name: 'Treino', icon: Dumbbell, color: 'text-brand-soft' },
  body: {
    name: 'Corpo todo',
    icon: PersonStanding,
    color: 'text-body',
    iconClass: 'size-10.5 stroke-[1.5]',
  },
  diet: { name: 'Dieta', icon: Utensils, color: 'text-kcal' },
  cardio: { name: 'Cardio', icon: HeartPulse, color: 'text-cardio' },
}

const SIZE = 200
const GAP = 0.01

interface SliceProps {
  /** Começo e tamanho da fatia, de 0 a 1 da volta. */
  start: number
  length: number
  /** Quanto da fatia está cumprido, de 0 a 100. */
  percent: number
  width: number
  delay?: number
}

/** Uma fatia do gráfico: a parte cumprida em cor cheia e o que faltou apagado. */
function Slice({ start, length, percent, width, delay = 0 }: SliceProps) {
  const circle = {
    cx: SIZE / 2,
    cy: SIZE / 2,
    r: (SIZE - width) / 2 - 1,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: width,
  }
  return (
    <>
      <motion.circle
        {...circle}
        strokeOpacity={0.22}
        initial={false}
        animate={{ pathLength: length, pathOffset: start }}
      />
      {percent > 0 && (
        <motion.circle
          {...circle}
          initial={{ pathLength: 0, pathOffset: start }}
          whileInView={{ pathLength: (length * percent) / 100, pathOffset: start }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay, ease: 'easeOut' }}
        />
      )}
    </>
  )
}

function TotalChart({ percent, items }: Pick<Commitment, 'percent' | 'items'>) {
  const counted = items.filter((item) => item.percent !== null)
  const slices = counted.length > 0 ? counted : items
  const share = 1 / slices.length
  return (
    <div className="relative mx-auto mt-4.5 mb-5.5 size-52">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden className="block size-full -rotate-90">
        {slices.map((item, index) => (
          <g key={item.key} className={STYLES[item.key].color}>
            <Slice
              start={index * share + GAP / 2}
              length={share - GAP}
              percent={item.percent ?? 0}
              width={26}
              delay={index * 0.1}
            />
          </g>
        ))}
      </svg>
      <p className="absolute inset-0 flex items-center justify-center display text-[72px] leading-none">
        {percent === null ? '–' : <AnimatedNumber value={percent} format={(v) => `${v}%`} />}
      </p>
    </div>
  )
}

function ItemTile({ item }: { item: Item }) {
  const { name, icon: Icon, color, iconClass } = STYLES[item.key]
  return (
    <li className="flex flex-col items-center rounded-[14px] bg-bg px-2 pt-4 pb-3.5 text-center">
      <span className={cn('relative flex size-21 items-center justify-center', color)}>
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          aria-hidden
          className="absolute inset-0 size-full -rotate-90"
        >
          <Slice start={0} length={1} percent={item.percent ?? 0} width={22} />
        </svg>
        <Icon aria-hidden className={cn('size-7.5', iconClass)} />
      </span>
      <span className="mt-3 display text-[32px] leading-none">
        {item.percent === null ? '–' : `${item.percent}%`}
      </span>
      <span className="mt-1 text-base font-medium">{name}</span>
    </li>
  )
}

export function CommitmentCard({ commitment }: { commitment: Commitment }) {
  const { percent, items } = commitment
  return (
    <Card>
      <CardTitle className="text-center">Comprometimento</CardTitle>
      <p className="mt-0.5 text-center text-[15px] text-muted">
        {percent === null ? 'aparece depois da primeira semana completa' : 'últimas 4 semanas'}
      </p>
      <TotalChart percent={percent} items={items} />
      <ul className="grid grid-cols-2 gap-2.5">
        {items.map((item) => (
          <ItemTile key={item.key} item={item} />
        ))}
      </ul>
    </Card>
  )
}
