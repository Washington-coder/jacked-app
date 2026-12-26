import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router'
import { useCatalog, useTodayWorkout } from '@/api/queries'
import type { Catalog, Workout } from '@/api/types'
import { ExerciseMedia } from '@/components/ExerciseMedia'
import { QueryState } from '@/components/QueryState'
import { BackLink, Page } from '@/components/ui/Page'
import { cn } from '@/lib/cn'
import { muscleText } from '@/lib/muscles'
import { isComplete, nextExercise } from './progress'
import { SetLogger } from './SetLogger'

function SetsScreen({ workout, catalog }: { workout: Workout; catalog: Catalog }) {
  const [params, setParams] = useSearchParams()
  // Fica no mesmo exercício depois da última série, até a pessoa tocar em "Próximo".
  const [first] = useState(() => (nextExercise(workout) ?? workout.exercises.at(-1))?.slug)
  const slug = params.get('exercicio') ?? first
  const current = workout.exercises.find((exercise) => exercise.slug === slug)
  const info = catalog.exercises.find(({ slug }) => slug === current?.slug)
  if (!current || !info) return <Navigate to="/treino" replace />

  const position = workout.exercises.indexOf(current) + 1
  return (
    <>
      <header className="rounded-b-3xl bg-brand px-5 pt-3 pb-5 text-white">
        <div className="flex items-center justify-between">
          <BackLink to="/treino" label="Voltar para a lista" />
          <span className="text-base font-semibold">
            Exercício {position} de {workout.exercises.length}
          </span>
        </div>
        <div aria-hidden className="mt-1 mb-4.5 flex gap-1">
          {workout.exercises.map((exercise) => (
            <span
              key={exercise.slug}
              className={cn(
                'h-1.5 flex-1 rounded-[3px] transition-colors duration-300',
                isComplete(exercise)
                  ? 'bg-white'
                  : exercise === current
                    ? 'bg-link'
                    : 'bg-brand-soft',
              )}
            />
          ))}
        </div>
        <h1 className="display text-[44px] leading-none">{info.name}</h1>
        <p className="mt-1 text-base">{muscleText(info.groups)}</p>
        <ExerciseMedia exercise={info} className="mt-3.5" />
      </header>
      <SetLogger
        key={current.slug}
        workout={workout}
        exercise={current}
        info={info}
        nameOf={(slug) => catalog.exercises.find((e) => e.slug === slug)?.name ?? slug}
        onOpen={(slug) => setParams({ exercicio: slug }, { replace: true })}
      />
    </>
  )
}

export function SetsPage() {
  const workout = useTodayWorkout()
  const catalog = useCatalog()
  return (
    <Page title="Registrar série">
      <QueryState query={workout}>
        {(data) =>
          data.state === 'in_progress' ? (
            <QueryState query={catalog}>
              {(items) => <SetsScreen workout={data} catalog={items} />}
            </QueryState>
          ) : (
            <Navigate to="/treino" replace />
          )
        }
      </QueryState>
    </Page>
  )
}
