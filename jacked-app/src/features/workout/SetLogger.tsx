import { ChevronLeft, ChevronRight, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { useSaveSet, useUndoSet } from '@/api/queries'
import type { Exercise, Workout, WorkoutExercise } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { PageBody } from '@/components/ui/Page'
import { Stepper } from '@/components/ui/Stepper'
import { cn } from '@/lib/cn'
import { shortDate } from '@/lib/dates'
import { clamp, formatClock, formatKg } from '@/lib/format'
import { FinishWorkoutButton } from './FinishWorkoutButton'
import { barHint, isComplete, minimumWeight, nextExercise } from './progress'
import { useRestTimer } from './useRestTimer'

const MAX_WEIGHT = 500
const MAX_REPS = 100

const setText = (weight: number, reps: number) =>
  weight > 0 ? `${formatKg(weight)} × ${reps}` : `${reps} reps`

function SetList({ exercise }: { exercise: WorkoutExercise }) {
  return (
    <ol aria-label="Séries" className="mt-1 flex gap-2">
      {Array.from({ length: exercise.sets }, (_, index) => {
        const done = exercise.done[index]
        const current = index === exercise.done.length
        return (
          <li
            key={index}
            aria-current={current ? 'step' : undefined}
            className={cn(
              'flex min-h-15.5 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[10px] border-2 transition-colors duration-300',
              done && 'border-ink bg-ink text-bg',
              !done && current && 'border-link bg-card text-link',
              !done && !current && 'border-line text-muted',
            )}
          >
            <span className="text-[13px] font-medium">{done ? 'Feita' : `Série ${index + 1}`}</span>
            <span className="display text-xl leading-none">
              {done ? setText(done.weight, done.reps) : current ? 'agora' : '–'}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

interface SetLoggerProps {
  workout: Workout
  exercise: WorkoutExercise
  info: Exercise
  nameOf: (slug: string) => string
  onOpen: (slug: string) => void
}

export function SetLogger({ workout, exercise, info, nameOf, onOpen }: SetLoggerProps) {
  const latest = exercise.done.at(-1)
  const [weight, setWeight] = useState(latest?.weight ?? exercise.weight)
  const [reps, setReps] = useState(exercise.reps)
  const rest = useRestTimer()
  const save = useSaveSet()
  const undo = useUndoSet()

  const complete = isComplete(exercise)
  const next = nextExercise(workout, exercise.slug)
  const index = workout.exercises.indexOf(exercise)
  const before = workout.exercises[index - 1]
  const after = workout.exercises[index + 1]
  const busy = save.isPending || undo.isPending
  const plates = info.is_bar ? barHint(weight) : null

  if (workout.id === null) return null
  const path = { workout_id: workout.id }

  const changeWeight = (direction: 1 | -1) =>
    setWeight((value) =>
      clamp(value + direction * info.increment, minimumWeight(info.is_bar), MAX_WEIGHT),
    )

  const saveSet = () =>
    save.mutate(
      {
        params: { path },
        body: { exercise: exercise.slug, position: exercise.done.length, weight, reps },
      },
      { onSuccess: rest.start },
    )

  const undoSet = () =>
    undo.mutate(
      { params: { path: { ...path, exercise: exercise.slug } } },
      { onSuccess: rest.stop },
    )

  return (
    <PageBody className="gap-2.5">
      <div>
        <p className="mx-1 mb-1.5 flex items-baseline justify-between gap-3 text-base font-semibold">
          Carga
          {info.is_bar && (
            <span className="text-sm font-medium text-muted">
              {plates
                ? `barra 20 kg + ${formatKg(plates.plates)} kg de cada lado`
                : 'só a barra, 20 kg'}
            </span>
          )}
        </p>
        <Stepper name="carga" onDown={() => changeWeight(-1)} onUp={() => changeWeight(1)}>
          <span aria-live="polite">
            <span className="display text-[46px] leading-none">{formatKg(weight)}</span>{' '}
            <span className="text-[17px] text-muted">kg</span>
          </span>
        </Stepper>
      </div>
      <div>
        <p className="mx-1 mb-1.5 text-base font-semibold">Repetições</p>
        <Stepper
          name="repetições"
          onDown={() => setReps((value) => clamp(value - 1, 1, MAX_REPS))}
          onUp={() => setReps((value) => clamp(value + 1, 1, MAX_REPS))}
        >
          <span aria-live="polite" className="display text-[46px] leading-none">
            {reps}
          </span>
        </Stepper>
      </div>
      <SetList exercise={exercise} />
      <div className="flex min-h-11 items-center justify-between gap-3 text-base">
        <RestOrLastTime remaining={rest.remaining} last={exercise.last} />
        {exercise.done.length > 0 && (
          <Button
            variant="secondary"
            disabled={busy}
            onClick={undoSet}
            className="min-h-11 w-auto flex-none px-3.5 text-[15px]"
          >
            <Undo2 aria-hidden className="size-4" />
            Desfazer série
          </Button>
        )}
      </div>
      <div className="mt-auto pt-2">
        {!complete && (
          <Button loading={busy} onClick={saveSet} className="min-h-15 text-[19px]">
            Concluir série {exercise.done.length + 1}
          </Button>
        )}
        {complete && next && (
          <Button onClick={() => onOpen(next.slug)} className="min-h-15 text-[19px]">
            Próximo: {nameOf(next.slug)}
          </Button>
        )}
        {complete && !next && <FinishWorkoutButton workout={workout} />}
      </div>
      <nav aria-label="Trocar de exercício" className="flex gap-2.5">
        <Button
          variant="secondary"
          disabled={busy || !before}
          onClick={() => before && onOpen(before.slug)}
          aria-label="Exercício anterior"
          className="flex-1"
        >
          <ChevronLeft aria-hidden className="size-5" strokeWidth={2.4} />
          Anterior
        </Button>
        <Button
          variant="secondary"
          disabled={busy || !after}
          onClick={() => after && onOpen(after.slug)}
          aria-label="Próximo exercício"
          className="flex-1"
        >
          Próximo
          <ChevronRight aria-hidden className="size-5" strokeWidth={2.4} />
        </Button>
      </nav>
    </PageBody>
  )
}

function RestOrLastTime({ remaining, last }: { remaining: number; last: WorkoutExercise['last'] }) {
  if (remaining > 0) {
    return (
      <p role="timer">
        Descanso <strong className="font-semibold">{formatClock(remaining)}</strong>
      </p>
    )
  }
  if (!last) return <p className="text-muted">Primeira vez neste exercício</p>
  return (
    <p>
      Em {shortDate(last.date)} você fez{' '}
      <strong className="font-semibold">
        {last.weight > 0 ? `${formatKg(last.weight)} kg × ${last.reps}` : `${last.reps} reps`}
      </strong>
    </p>
  )
}
