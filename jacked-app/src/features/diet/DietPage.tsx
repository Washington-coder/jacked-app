import { History, Plus, Target } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useDietToday } from '@/api/queries'
import type { DietToday, Meal } from '@/api/types'
import { QueryState } from '@/components/QueryState'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { ButtonLink } from '@/components/ui/Button'
import { Card, CardTitle } from '@/components/ui/Card'
import { Page, PageBody } from '@/components/ui/Page'
import { WeekDots } from '@/components/WeekDots'
import { formatNumber } from '@/lib/format'
import { KcalGoalSheet } from './KcalGoalSheet'
import { MealList } from './MealList'
import { MealSheet } from './MealSheet'

function BalanceCard({ diet }: { diet: DietToday }) {
  const [editing, setEditing] = useState(false)
  const { kcal_goal: goal } = diet
  const eaten = diet.today.kcal
  const left = goal - eaten
  const share = Math.min(100, Math.round((100 * eaten) / goal))
  return (
    <Card tone="brand" className="flex flex-col gap-4">
      <CardTitle>
        {left >= 0 ? 'Você ainda pode comer hoje' : 'Você passou da meta de hoje'}
      </CardTitle>
      <p>
        <span className="display text-[88px] leading-[0.9] text-kcal">
          <AnimatedNumber value={Math.abs(left)} />
        </span>{' '}
        <span className="text-[19px] font-medium">kcal</span>
      </p>
      <div>
        <div
          role="img"
          aria-label={`${formatNumber(eaten)} de ${formatNumber(goal)} quilocalorias`}
          className="h-3.5 overflow-hidden rounded bg-brand-soft"
        >
          <motion.div
            className="h-full rounded bg-white"
            initial={{ width: 0 }}
            animate={{ width: `${share}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-base">
          <span>
            Comeu <strong className="font-semibold text-kcal">{formatNumber(eaten)}</strong>
          </span>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="-my-1 flex min-h-11 items-center gap-1.5 rounded-lg border-[1.5px] border-link px-3 font-semibold transition-colors hover:bg-brand-soft"
          >
            <Target aria-hidden className="size-4.5" />
            <span>
              Meta <span className="text-kcal">{formatNumber(goal)}</span>
            </span>
          </button>
        </div>
      </div>
      <ButtonLink variant="inverted" to="/dieta/adicionar">
        <Plus aria-hidden className="size-5" strokeWidth={2.6} />
        Adicionar comida
      </ButtonLink>
      <KcalGoalSheet open={editing} onOpenChange={setEditing} goal={goal} />
    </Card>
  )
}

export function DietPage() {
  const diet = useDietToday()
  const [selected, setSelected] = useState<Meal | null>(null)
  return (
    <Page title="Dieta" className="min-h-0 flex-1">
      <QueryState query={diet}>
        {(data) => (
          <PageBody className="pt-6">
            <h1 className="mx-1 display text-[38px] leading-[1.05]">Dieta</h1>
            <BalanceCard diet={data} />
            <Card className="pb-2">
              <CardTitle className="mb-1">Comidas de hoje</CardTitle>
              {data.today.meals.length > 0 ? (
                <MealList meals={data.today.meals.toReversed()} onSelect={setSelected} />
              ) : (
                <p className="pt-1 pb-3 text-base leading-snug text-muted">
                  Nada registrado ainda. Adicione a primeira comida do dia.
                </p>
              )}
            </Card>
            <Card className="flex flex-col gap-3.5">
              <CardTitle>Dieta na semana</CardTitle>
              <WeekDots
                days={data.week}
                labels={{ done: 'dentro da meta', missed: 'fora da meta' }}
              />
              <ButtonLink variant="secondary" to="/dieta/historico" className="mt-1">
                <History aria-hidden className="size-5" />
                Ver histórico
              </ButtonLink>
            </Card>
          </PageBody>
        )}
      </QueryState>
      <MealSheet meal={selected} onClose={() => setSelected(null)} />
    </Page>
  )
}
