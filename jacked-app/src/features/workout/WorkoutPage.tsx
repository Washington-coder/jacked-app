import { useNavigate } from 'react-router'
import { useStartWorkout, useTodayWorkout } from '@/api/queries'
import type { Workout } from '@/api/types'
import { WorkoutFigure } from '@/components/body/WorkoutFigure'
import { QueryState } from '@/components/QueryState'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card, CardTitle } from '@/components/ui/Card'
import { Page, PageBody } from '@/components/ui/Page'
import { todayIso, weekdayDate } from '@/lib/dates'
import { capitalize } from '@/lib/format'
import { CardioCard } from './CardioCard'
import { ExerciseList } from './ExerciseList'
import { FinishWorkoutButton } from './FinishWorkoutButton'

function StartButton({ workout }: { workout: Workout }) {
  const navigate = useNavigate()
  const start = useStartWorkout()
  const open = () => start.mutate({}, { onSuccess: () => void navigate('/treino/series') })

  if (workout.state === 'done') {
    return <ButtonLink to={`/treino/${workout.id}/concluido`}>Ver resumo do treino</ButtonLink>
  }
  if (workout.state === 'in_progress') {
    return (
      <>
        {workout.done_sets < workout.total_sets && (
          <ButtonLink to="/treino/series">Continuar treino</ButtonLink>
        )}
        {workout.done_sets > 0 && <FinishWorkoutButton workout={workout} />}
      </>
    )
  }
  const restDay = workout.date !== todayIso()
  return (
    <>
      <Button loading={start.isPending} onClick={open}>
        {restDay ? 'Adiantar este treino' : 'Começar treino'}
      </Button>
      {restDay && (
        <p className="-mt-1 text-center text-[15px] text-muted">
          Hoje é seu dia de descanso. Este é o próximo treino do plano.
        </p>
      )}
    </>
  )
}

function WorkoutHeader({ workout }: { workout: Workout }) {
  return (
    <header className="rounded-b-3xl bg-brand px-5 pt-6 pb-5.5 text-white">
      <p className="text-[17px] font-semibold">
        {capitalize(weekdayDate(workout.date))}
        {workout.state === 'done' && ', concluído'}
      </p>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <h1 className="display text-[76px] leading-[0.92] [overflow-wrap:anywhere]">
            {workout.title}
          </h1>
          <p className="mt-3 text-[17px] leading-snug">
            <strong className="font-semibold">
              {workout.done_exercises} de {workout.exercises.length} exercícios
            </strong>
            <br />
            {workout.done_sets} de {workout.total_sets} séries
          </p>
        </div>
        <WorkoutFigure groups={workout.groups} className="h-[130px]" />
      </div>
    </header>
  )
}

export function WorkoutPage() {
  const workout = useTodayWorkout()
  return (
    <Page title="Treino" className="min-h-0 flex-1">
      <QueryState query={workout}>
        {(data) => (
          <>
            <WorkoutHeader workout={data} />
            <PageBody>
              <StartButton workout={data} />
              <Card className="pb-2">
                <CardTitle className="mb-1.5">Exercícios</CardTitle>
                <ExerciseList workout={data} />
              </Card>
              {data.cardio && <CardioCard cardio={data.cardio} />}
            </PageBody>
          </>
        )}
      </QueryState>
    </Page>
  )
}
