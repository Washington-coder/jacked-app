import type { ReactNode } from 'react'
import type { Exercise, WorkoutExercise } from '@/api/types'
import { ExerciseMedia } from '@/components/ExerciseMedia'
import { Sheet } from '@/components/ui/Sheet'
import { longDate } from '@/lib/dates'
import { formatKg } from '@/lib/format'
import { muscleText } from '@/lib/muscles'

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t-[1.5px] border-divider py-2.5 first:border-t-0">
      <dt className="text-base text-muted">{label}</dt>
      <dd className="text-right text-[17px] font-semibold">{children}</dd>
    </div>
  )
}

function SetText({ weight, reps }: { weight: number; reps: number }) {
  if (weight === 0) return <span className="text-reps">{reps} reps</span>
  return (
    <>
      <span className="text-weight">{formatKg(weight)} kg</span> ×{' '}
      <span className="text-reps">{reps}</span>
    </>
  )
}

interface ExerciseSheetProps {
  exercise: WorkoutExercise | null
  info: Exercise | undefined
  onClose: () => void
}

/** Como fazer o exercício e o que está planejado, sem precisar começar o treino. */
export function ExerciseSheet({ exercise, info, onClose }: ExerciseSheetProps) {
  return (
    <Sheet
      open={exercise !== null}
      onOpenChange={(open) => !open && onClose()}
      title={info?.name ?? exercise?.slug ?? ''}
      description={info && muscleText(info.groups)}
    >
      {exercise && (
        <>
          <ExerciseMedia exercise={info} />
          {info?.has_gif && <p className="text-base leading-snug">{info.tip}</p>}
          <dl>
            <Detail label="Séries e repetições">
              <span className="text-reps">
                {exercise.sets} × {exercise.reps}
              </span>
            </Detail>
            <Detail label="Carga">
              {exercise.weight > 0 ? (
                <span className="text-weight">{formatKg(exercise.weight)} kg</span>
              ) : (
                'Sem carga'
              )}
            </Detail>
            {exercise.done.length > 0 && (
              <Detail label="Séries feitas">
                {exercise.done.map((set) => (
                  <span key={set.position} className="block">
                    <SetText weight={set.weight} reps={set.reps} />
                  </span>
                ))}
              </Detail>
            )}
            {exercise.last && (
              <Detail label={`Última vez, ${longDate(exercise.last.date)}`}>
                <SetText weight={exercise.last.weight} reps={exercise.last.reps} />
              </Detail>
            )}
          </dl>
        </>
      )}
    </Sheet>
  )
}
