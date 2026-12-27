import type { Workout, WorkoutExercise } from '@/api/types'
import { cn } from '@/lib/cn'
import { isComplete } from './progress'

interface ExerciseDotsProps {
  workout: Workout
  current: WorkoutExercise
}

/** Uma bolinha numerada por exercício. Fica verde quando todas as séries dele terminam. */
export function ExerciseDots({ workout, current }: ExerciseDotsProps) {
  return (
    <ol
      aria-label="Exercícios do treino"
      className="mt-1 mb-4 flex justify-between gap-1.5 text-center"
    >
      {workout.exercises.map((exercise, index) => {
        const done = isComplete(exercise)
        const active = exercise === current
        const status = done ? 'concluído' : active ? 'agora' : 'a fazer'
        return (
          <li
            key={exercise.slug}
            aria-label={`${index + 1}, ${status}`}
            aria-current={active ? 'step' : undefined}
            className={cn(
              'flex aspect-square min-w-0 flex-[0_1_36px] items-center justify-center rounded-full border-2 display text-xl leading-none transition-colors duration-300',
              done && 'border-good bg-good text-bg',
              !done && active && 'border-good-on-brand text-white',
              !done && !active && 'border-accent text-white/80',
            )}
          >
            {index + 1}
          </li>
        )
      })}
    </ol>
  )
}
