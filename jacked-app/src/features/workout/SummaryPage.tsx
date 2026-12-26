import { motion } from 'motion/react'
import { Navigate, useParams } from 'react-router'
import { useWorkoutSummary } from '@/api/queries'
import type { WorkoutSummary } from '@/api/types'
import { BodyPair } from '@/components/body/BodyPair'
import { QueryState } from '@/components/QueryState'
import { StreakPanel } from '@/components/StreakPanel'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { ButtonLink } from '@/components/ui/Button'
import { Card, CardTitle } from '@/components/ui/Card'
import { Page, PageBody } from '@/components/ui/Page'
import { longDate } from '@/lib/dates'
import { formatNumber, joinList, plural } from '@/lib/format'
import { MUSCLE_GROUPS, MUSCLE_NAMES, toMuscleGroups } from '@/lib/muscles'

function missingText(missing: string[]) {
  if (missing.length === 0) return 'O corpo todo está treinado!'
  return `${plural(missing.length, 'Falta', 'Faltam')} ${joinList(missing)}`
}

function Summary({ summary }: { summary: WorkoutSummary }) {
  const trained = new Set(toMuscleGroups(summary.week_groups))
  const missing = MUSCLE_GROUPS.filter((group) => !trained.has(group)).map((group) =>
    MUSCLE_NAMES[group].toLowerCase(),
  )
  return (
    <>
      <header className="rounded-b-3xl bg-brand px-5 pt-8 pb-6 text-white">
        <p className="text-[17px] font-semibold">
          {summary.title}, {longDate(summary.date)}
        </p>
        <h1 className="mt-1.5 mb-5 display text-[60px] leading-[0.95]">Treino concluído</h1>
        <dl className="flex gap-2.5 text-center">
          <div className="flex flex-1 flex-col-reverse rounded-[14px] bg-brand-deep px-2 py-4">
            <dt className="mt-1 text-base">{plural(summary.set_count, 'série', 'séries')}</dt>
            <dd className="display text-[44px] leading-none">
              <AnimatedNumber value={summary.set_count} />
            </dd>
          </div>
          <div className="flex flex-[1.6] flex-col-reverse rounded-[14px] bg-brand-deep px-2 py-4">
            <dt className="mt-1 text-base">somando todas as séries</dt>
            <dd className="display text-[44px] leading-none">
              <AnimatedNumber
                value={summary.volume_kg}
                format={(value) => `${formatNumber(value)} kg`}
              />
            </dd>
          </div>
        </dl>
      </header>
      <PageBody>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.35, duration: 0.6, delay: 0.1 }}
        >
          <Card className="flex flex-col gap-4">
            <StreakPanel
              streak={summary.streak}
              praise={`Parabéns! Treino de ${summary.title.toLowerCase()} feito.`}
            />
          </Card>
        </motion.div>
        <Card>
          <CardTitle>Músculos da semana</CardTitle>
          <p className="mt-1 mb-3.5 text-[15px] text-muted">
            <strong className="font-semibold text-ink">
              {trained.size} de {MUSCLE_GROUPS.length} grupos
            </strong>
            . {missingText(missing)}
          </p>
          <BodyPair active={trained} />
        </Card>
        <ButtonLink to="/">Voltar para o início</ButtonLink>
      </PageBody>
    </>
  )
}

export function SummaryPage() {
  const id = Number(useParams().id)
  const summary = useWorkoutSummary(id)
  if (!Number.isInteger(id)) return <Navigate to="/treino" replace />
  return (
    <Page title="Treino concluído">
      <QueryState query={summary}>{(data) => <Summary summary={data} />}</QueryState>
    </Page>
  )
}
