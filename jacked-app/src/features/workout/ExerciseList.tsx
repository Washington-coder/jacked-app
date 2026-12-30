import { Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { useCatalog } from '@/api/queries'
import type { Exercise, Workout, WorkoutExercise } from '@/api/types'
import { cn } from '@/lib/cn'
import { formatKg } from '@/lib/format'
import { muscleText } from '@/lib/muscles'
import { ExerciseSheet } from './ExerciseSheet'
import { isComplete, nextExercise, setsPath } from './progress'

function StatusCircle({
  position,
  done,
  current,
}: {
  position: number
  done: boolean
  current: boolean
}) {
  const label = done ? 'Feito' : `${position}, ${current ? 'agora' : 'a fazer'}`
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        'flex size-[38px] flex-none items-center justify-center rounded-full border-2 display text-[21px] leading-none',
        done && 'border-good bg-good text-bg',
        !done && current && 'border-good text-good-text',
        !done && !current && 'border-line text-muted',
      )}
    >
      {done ? <Check aria-hidden className="size-4.5" strokeWidth={3.4} /> : position}
    </span>
  )
}

function ExerciseRow({
  item,
  info,
  position,
  current,
}: {
  item: WorkoutExercise
  info: Exercise | undefined
  position: number
  current: boolean
}) {
  return (
    <>
      <StatusCircle position={position} done={isComplete(item)} current={current} />
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] leading-tight font-semibold">
          {info?.name ?? item.slug}
        </span>
        <span className="mt-0.5 block text-sm text-muted">{info && muscleText(info.groups)}</span>
      </span>
      <span className="flex-none text-right">
        <span
          className={cn(
            'block display text-[22px] leading-tight',
            item.weight > 0 && 'text-weight',
          )}
        >
          {item.weight > 0 ? `${formatKg(item.weight)} kg` : 'Sem carga'}
        </span>
        <span className="mt-0.5 block text-[17px] font-bold text-reps">
          {item.sets} × {item.reps}
        </span>
      </span>
    </>
  )
}

/** Com o treino aberto, tocar em um exercício abre o registro dele. Fora disso, abre os detalhes. */
export function ExerciseList({ workout }: { workout: Workout }) {
  const { exercises } = useCatalog()
  const [selected, setSelected] = useState<WorkoutExercise | null>(null)
  const current = workout.state === 'done' ? undefined : nextExercise(workout)?.slug
  // O fundo passa um pouco da linha, para o destaque não encostar no texto.
  const rowClass =
    '-mx-2.5 my-1 flex w-[calc(100%+20px)] items-center gap-3.5 rounded-xl px-2.5 py-2 text-left transition duration-150 hover:bg-inner active:scale-[0.98] active:bg-divider'
  return (
    <>
      <ol>
        {workout.exercises.map((item, index) => {
          const row = (
            <ExerciseRow
              item={item}
              info={exercises.get(item.slug)}
              position={index + 1}
              current={item.slug === current}
            />
          )
          return (
            <li key={item.slug} className="border-t-[1.5px] border-divider first:border-t-0">
              {workout.state === 'in_progress' ? (
                <Link to={setsPath(item.slug)} className={rowClass}>
                  {row}
                </Link>
              ) : (
                <button type="button" onClick={() => setSelected(item)} className={rowClass}>
                  {row}
                </button>
              )}
            </li>
          )
        })}
      </ol>
      <ExerciseSheet
        exercise={selected}
        info={selected ? exercises.get(selected.slug) : undefined}
        onClose={() => setSelected(null)}
      />
    </>
  )
}
