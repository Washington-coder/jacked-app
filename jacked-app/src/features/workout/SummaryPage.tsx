import { Check } from 'lucide-react'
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
import { plural } from '@/lib/format'
import { MUSCLE_GROUPS, MUSCLE_NAMES, toMuscleGroups, type MuscleGroup } from '@/lib/muscles'

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-1 flex-col-reverse rounded-[14px] bg-brand-deep px-2 py-4">
      <dt className="mt-1 text-base font-medium">{label}</dt>
      <dd className="display text-[52px] leading-none">
        <AnimatedNumber value={value} />
      </dd>
    </div>
  )
}

function WeekMuscles({ trained }: { trained: Set<MuscleGroup> }) {
  const missing = MUSCLE_GROUPS.filter((group) => !trained.has(group))
  return (
    <Card>
      <CardTitle>Músculos da semana</CardTitle>
      <p className="mt-3.5 mb-4.5 text-center">
        <span className="block display text-[44px] leading-none">
          {trained.size} de {MUSCLE_GROUPS.length}
        </span>
        <span className="mt-1 block text-base text-muted">grupos treinados</span>
      </p>
      <BodyPair active={trained} />
      <p id="faltam" className="mt-4.5 text-center text-base text-muted">
        {missing.length > 0 ? 'Ainda faltam nesta semana' : 'O corpo todo está treinado!'}
      </p>
      {missing.length > 0 && (
        <ul aria-labelledby="faltam" className="mt-2.5 flex flex-wrap justify-center gap-2">
          {missing.map((group) => (
            <li
              key={group}
              className="flex min-h-9 items-center rounded-[10px] border-[1.5px] border-line px-3.5 text-[15px] font-medium"
            >
              {MUSCLE_NAMES[group]}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function Summary({ summary }: { summary: WorkoutSummary }) {
  const trained = new Set(toMuscleGroups(summary.week_groups))
  return (
    <>
      <header className="rounded-b-3xl bg-brand px-5 pt-8 pb-6 text-center text-white">
        <motion.span
          aria-hidden
          className="mx-auto mb-3.5 flex size-14 items-center justify-center rounded-full bg-good text-bg"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', bounce: 0.5, duration: 0.6 }}
        >
          <Check className="size-8" strokeWidth={3.2} />
        </motion.span>
        <h1 className="display text-[52px] leading-none">Treino concluído</h1>
        <p className="mt-2 mb-5 text-lg font-medium">
          Treino de {summary.title.toLowerCase()}, {longDate(summary.date)}
        </p>
        <dl className="flex gap-2.5">
          <Stat
            value={summary.exercise_count}
            label={plural(summary.exercise_count, 'exercício', 'exercícios')}
          />
          <Stat value={summary.set_count} label={plural(summary.set_count, 'série', 'séries')} />
        </dl>
      </header>
      <PageBody>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', bounce: 0.35, duration: 0.6, delay: 0.1 }}
        >
          <Card className="flex flex-col gap-4">
            <StreakPanel streak={summary.streak} praise="Parabéns!" celebrate />
          </Card>
        </motion.div>
        <WeekMuscles trained={trained} />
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
