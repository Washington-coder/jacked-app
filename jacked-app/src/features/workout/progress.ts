import type { Workout, WorkoutExercise } from '@/api/types'

export const isComplete = (exercise: WorkoutExercise) => exercise.done.length >= exercise.sets

/** O próximo exercício incompleto depois de `slug`, voltando ao começo da lista se precisar. */
export function nextExercise(workout: Workout, slug?: string): WorkoutExercise | undefined {
  const index = workout.exercises.findIndex((exercise) => exercise.slug === slug)
  const ordered = [...workout.exercises.slice(index + 1), ...workout.exercises.slice(0, index + 1)]
  return ordered.find((exercise) => !isComplete(exercise))
}

export const setsPath = (slug: string) => `/treino/series?exercicio=${slug}`

const BAR_KG = 20

/** Quanto colocar de cada lado da barra. */
export function barHint(weight: number): { plates: number } | null {
  return weight > BAR_KG ? { plates: (weight - BAR_KG) / 2 } : null
}

export const minimumWeight = (isBar: boolean) => (isBar ? BAR_KG : 0)
