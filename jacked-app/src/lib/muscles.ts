import { capitalize, joinList } from './format'

export const MUSCLE_NAMES = {
  peito: 'Peito',
  costas: 'Costas',
  ombros: 'Ombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebraco: 'Antebraço',
  quadriceps: 'Quadríceps',
  posterior: 'Posterior',
  gluteos: 'Glúteos',
  panturrilhas: 'Panturrilhas',
  abdomen: 'Abdômen',
} as const

export type MuscleGroup = keyof typeof MUSCLE_NAMES

export const MUSCLE_GROUPS = Object.keys(MUSCLE_NAMES) as MuscleGroup[]

const isMuscleGroup = (slug: string): slug is MuscleGroup => slug in MUSCLE_NAMES

/** A API manda os grupos como texto. Um grupo que este app ainda não conhece fica de fora. */
export const toMuscleGroups = (slugs: string[]) => slugs.filter(isMuscleGroup)

export const muscleNames = (slugs: string[]) => toMuscleGroups(slugs).map((g) => MUSCLE_NAMES[g])

/** ["peito", "triceps"] → "Peito e tríceps" */
export const muscleText = (slugs: string[]) =>
  capitalize(joinList(muscleNames(slugs).map((name) => name.toLowerCase())))
