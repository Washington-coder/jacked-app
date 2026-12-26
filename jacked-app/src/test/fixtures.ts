import type { Catalog, DietToday, Exercise, Session, User, Workout } from '@/api/types'
import { MUSCLE_GROUPS, MUSCLE_NAMES } from '@/lib/muscles'

const exercise = (slug: string, name: string, group: string, extra: Partial<Exercise> = {}) => ({
  slug,
  name,
  group,
  groups: [group],
  tip: `Dica de ${name}`,
  is_bar: false,
  has_gif: false,
  increment: 2.5,
  ...extra,
})

export const catalog: Catalog = {
  groups: MUSCLE_GROUPS.map((slug) => ({ slug, name: MUSCLE_NAMES[slug] })),
  exercises: [
    exercise('supino-reto', 'Supino reto', 'peito', { is_bar: true, has_gif: true }),
    exercise('crucifixo', 'Crucifixo', 'peito'),
    exercise('rosca-direta', 'Rosca direta', 'biceps'),
  ],
  cardios: [
    { slug: 'bicicleta', name: 'Bicicleta' },
    { slug: 'remo', name: 'Remo' },
  ],
}

export const newUser: User = { id: 'u1', email: 'ana@example.com', name: '', profile: null }

export const user: User = {
  ...newUser,
  name: 'Ana',
  profile: {
    goal: 'ganhar-massa',
    age: 30,
    sex: 'feminino',
    training_days: [0, 1, 3, 4],
    favorite_exercises: [],
    cardios: ['bicicleta'],
    kcal_goal: 2000,
    started_on: '2026-12-07',
  },
}

export const session = (of: User = user, token = 'token-1'): Session => ({
  access_token: token,
  token_type: 'bearer',
  expires_in: 900,
  user: of,
})

export const workout: Workout = {
  id: 7,
  state: 'in_progress',
  date: '2026-12-07',
  title: 'Peito',
  groups: ['peito'],
  exercises: [
    {
      slug: 'supino-reto',
      sets: 2,
      reps: 8,
      weight: 40,
      last: { date: '2026-11-30', weight: 40, reps: 8 },
      done: [],
    },
    { slug: 'crucifixo', sets: 1, reps: 12, weight: 10, last: null, done: [] },
  ],
  done_exercises: 0,
  done_sets: 0,
  total_sets: 3,
  cardio: null,
}

export const diet: DietToday = {
  kcal_goal: 2000,
  ai_enabled: false,
  today: { date: '2026-12-07', status: 'today', kcal: 500, meals: [] },
  week: [],
}
