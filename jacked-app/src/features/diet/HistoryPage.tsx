import { motion } from 'motion/react'
import { useState } from 'react'
import { useDietHistory } from '@/api/queries'
import type { DietDay, DietHistory } from '@/api/types'
import { QueryState } from '@/components/QueryState'
import { Card, CardTitle } from '@/components/ui/Card'
import { BackHeader, Page, PageBody } from '@/components/ui/Page'
import { cn } from '@/lib/cn'
import { shortDate, weekdayOf } from '@/lib/dates'
import { capitalize, formatNumber } from '@/lib/format'
import { MealList } from './MealList'

const GOAL_HEIGHT = 152
const LABEL_HEIGHT = 38
const MAX_BAR = 172

const isToday = (day: DietDay) => day.status === 'today'

const dayTitle = (day: DietDay) =>
  `${isToday(day) ? 'Hoje' : capitalize(weekdayOf(day.date).long)}, ${shortDate(day.date)}`

function statusText(day: DietDay, goal: number) {
  if (isToday(day)) return `Dia em andamento, meta de ${formatNumber(goal)} kcal`
  if (day.status === 'done') return 'Dentro da meta'
  if (day.meals.length === 0) return 'Nenhuma comida registrada'
  return day.kcal < goal
    ? `Faltaram ${formatNumber(goal - day.kcal)} kcal para a meta`
    : `Passou ${formatNumber(day.kcal - goal)} kcal da meta`
}

function barColor(day: DietDay) {
  if (isToday(day)) return 'bg-accent'
  return day.status === 'done' ? 'bg-good' : 'bg-bad'
}

interface DayBarsProps {
  history: DietHistory
  selected: DietDay
  onSelect: (date: string) => void
}

function DayBars({ history, selected, onSelect }: DayBarsProps) {
  const { days, kcal_goal: goal } = history
  return (
    <div className="relative flex h-[214px] items-end gap-1.5">
      <span
        aria-hidden
        className="absolute inset-x-0 border-t-2 border-dashed border-muted"
        style={{ bottom: GOAL_HEIGHT + LABEL_HEIGHT }}
      />
      {days.map((day, index) => {
        const active = day === selected
        const height = Math.min(MAX_BAR, Math.max(3, (day.kcal / goal) * GOAL_HEIGHT))
        return (
          <button
            key={day.date}
            type="button"
            aria-pressed={active}
            aria-label={`${dayTitle(day)}: ${formatNumber(day.kcal)} kcal`}
            onClick={() => onSelect(day.date)}
            className={cn(
              'relative flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 text-sm font-semibold',
              active ? 'text-bg' : 'text-muted',
            )}
          >
            <motion.span
              className={cn('w-6 origin-bottom rounded-t', barColor(day))}
              style={{ height }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.5, delay: index * 0.05, ease: 'easeOut' }}
            />
            <span
              className={cn(
                'flex h-[30px] w-full items-center justify-center rounded-lg transition-colors',
                active && 'bg-ink',
              )}
            >
              {isToday(day) ? 'Hoje' : weekdayOf(day.date).short}
            </span>
          </button>
        )
      })}
    </div>
  )
}

function HistoryContent({ history }: { history: DietHistory }) {
  const [date, setDate] = useState<string | null>(null)
  const selected = history.days.find((day) => day.date === date) ?? history.days.at(-1)
  if (!selected) return null
  return (
    <>
      <Card className="flex flex-col gap-4">
        <div>
          <CardTitle>Calorias por dia</CardTitle>
          <p className="mt-1 text-[15px] leading-snug text-muted">
            Verde é dia dentro da meta de {formatNumber(history.kcal_goal)} kcal, com 10% de folga.
            Vermelho é dia fora da meta.
          </p>
        </div>
        <DayBars history={history} selected={selected} onSelect={setDate} />
      </Card>
      <Card className="pb-2">
        <div className="flex items-baseline justify-between gap-3">
          <CardTitle>{dayTitle(selected)}</CardTitle>
          <span className="flex-none display text-[28px] leading-none text-kcal">
            {formatNumber(selected.kcal)}{' '}
            <span className="font-sans text-[15px] font-medium text-ink">kcal</span>
          </span>
        </div>
        <p className="mt-1 mb-2 text-[15px] text-muted">
          {statusText(selected, history.kcal_goal)}
        </p>
        <MealList meals={selected.meals} />
      </Card>
    </>
  )
}

export function HistoryPage() {
  const history = useDietHistory()
  return (
    <Page title="Histórico da dieta">
      <BackHeader to="/dieta" label="Voltar para a dieta" title="Histórico" />
      <QueryState query={history}>
        {(data) => (
          <PageBody>
            <HistoryContent history={data} />
          </PageBody>
        )}
      </QueryState>
    </Page>
  )
}
