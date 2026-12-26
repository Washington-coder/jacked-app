import type { Dashboard } from '@/api/types'
import { WorkoutFigure } from '@/components/body/WorkoutFigure'
import { ButtonLink } from '@/components/ui/Button'
import { Card, CardTitle } from '@/components/ui/Card'
import { relativeDay } from '@/lib/dates'
import { plural } from '@/lib/format'
import { muscleText } from '@/lib/muscles'

export function NextWorkoutCard({ dashboard }: { dashboard: Dashboard }) {
  const { next_workout: next, today, today_workout_id: doneId } = dashboard
  const started = next.state === 'in_progress'
  return (
    <Card tone="brand" className="flex flex-col gap-3.5">
      <div>
        <CardTitle>
          {started ? 'Treino em andamento' : `Próximo treino, ${relativeDay(next.date, today)}`}
        </CardTitle>
        <p className="mt-2 display text-[84px] leading-[0.9] [overflow-wrap:anywhere]">
          {next.title}
        </p>
      </div>
      <div className="flex items-stretch justify-between gap-3">
        <p className="flex min-w-24 flex-1 flex-col items-center justify-center gap-2.5 rounded-[14px] bg-brand-deep text-center">
          <span className="display text-[92px] leading-[0.8]">{next.exercise_count}</span>
          <span className="text-[17px] leading-none font-semibold">
            {plural(next.exercise_count, 'exercício', 'exercícios')}
          </span>
        </p>
        <WorkoutFigure groups={next.groups} />
      </div>
      <p className="text-base leading-snug">{muscleText(next.groups)}</p>
      {doneId !== null ? (
        <ButtonLink variant="inverted" to={`/treino/${doneId}/concluido`}>
          Ver o treino de hoje
        </ButtonLink>
      ) : (
        <ButtonLink variant="inverted" to="/treino">
          {started ? 'Continuar treino' : next.date === today ? 'Começar treino' : 'Ver treino'}
        </ButtonLink>
      )}
    </Card>
  )
}
