import { motion } from 'motion/react'
import type { Dashboard } from '@/api/types'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Card, CardTitle } from '@/components/ui/Card'
import { shortDate } from '@/lib/dates'

type Commitment = Dashboard['commitment']
type Item = Commitment['items'][number]

const LABELS: Record<Item['key'], { name: string; unit: string }> = {
  training: { name: 'Dias de treino', unit: 'dias' },
  body: { name: 'Corpo completo', unit: 'grupos' },
  diet: { name: 'Dieta', unit: 'dias' },
  cardio: { name: 'Cardio', unit: 'sessões' },
}

const percentText = (percent: number | null) => (percent === null ? '–' : `${percent}%`)

function ItemBar({ item, delay }: { item: Item; delay: number }) {
  const { name, unit } = LABELS[item.key]
  return (
    <li className="flex flex-col gap-1.5">
      <p className="flex items-baseline gap-2">
        <span className="text-base font-semibold">{name}</span>
        <span className="text-sm text-muted">
          {item.percent === null
            ? 'depois da 1ª semana completa'
            : `${item.done} de ${item.expected} ${unit}`}
        </span>
        <span className="ml-auto display text-[22px] leading-none">
          {percentText(item.percent)}
        </span>
      </p>
      <div aria-hidden className="h-3 overflow-hidden rounded bg-inner">
        <motion.div
          className="h-full origin-left rounded bg-accent"
          style={{ width: `${item.percent ?? 0}%` }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay, ease: 'easeOut' }}
        />
      </div>
    </li>
  )
}

export function CommitmentCard({ commitment }: { commitment: Commitment }) {
  const { percent, items, weeks } = commitment
  return (
    <Card className="flex flex-col gap-4.5">
      <div className="flex items-end gap-3">
        <span className="pb-0.5 display text-[84px] leading-[0.76]">
          {percent === null ? '–' : <AnimatedNumber value={percent} format={(v) => `${v}%`} />}
        </span>
        <div>
          <CardTitle>Comprometimento</CardTitle>
          <p className="mt-0.5 text-[15px] leading-tight text-muted">nas últimas 4 semanas</p>
        </div>
      </div>
      <ul className="flex flex-col gap-4.5">
        {items.map((item, index) => (
          <ItemBar key={item.key} item={item} delay={index * 0.08} />
        ))}
      </ul>
      <div className="flex flex-col gap-3">
        <h3 className="text-[15px] font-semibold">Semana a semana</h3>
        <ol className="flex items-end">
          {weeks.map((week, index) => (
            <li key={week.start} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="display text-lg leading-none">{percentText(week.percent)}</span>
              <motion.span
                aria-hidden
                className="w-6 origin-bottom rounded-t bg-accent"
                style={{ height: Math.max(2, (week.percent ?? 0) * 0.64) }}
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.08, ease: 'easeOut' }}
              />
              <span className="self-stretch border-t-[1.5px] border-line pt-1.5 text-center text-[13px] text-muted">
                {shortDate(week.start)}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  )
}
