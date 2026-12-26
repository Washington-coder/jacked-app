import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { OnboardingInput, User } from '@/api/types'

export interface OnboardingAnswers {
  goal: OnboardingInput['goal'] | null
  name: string
  age: number
  sex: OnboardingInput['sex'] | null
  trainingDays: number[]
  favorites: string[]
  cardios: string[]
  /** A pessoa tocou em "Não quero cardio agora". */
  noCardio: boolean
}

interface OnboardingDraft extends OnboardingAnswers {
  update: (answers: Partial<OnboardingAnswers>) => void
  loadFrom: (user: User) => void
  reset: () => void
}

const EMPTY: OnboardingAnswers = {
  goal: null,
  name: '',
  age: 25,
  sex: null,
  trainingDays: [],
  favorites: [],
  cardios: [],
  noCardio: false,
}

/** Respostas do onboarding. Ficam na aba para não se perderem se a página recarregar. */
export const useOnboardingDraft = create<OnboardingDraft>()(
  persist(
    (set) => ({
      ...EMPTY,
      update: (answers) => set(answers),
      loadFrom: ({ name, profile }) => {
        if (!profile) return
        set({
          goal: profile.goal,
          name,
          age: profile.age,
          sex: profile.sex,
          trainingDays: profile.training_days,
          favorites: profile.favorite_exercises,
          cardios: profile.cardios,
          noCardio: profile.cardios.length === 0,
        })
      },
      reset: () => set(EMPTY),
    }),
    { name: 'jacked-onboarding', storage: createJSONStorage(() => sessionStorage) },
  ),
)

export const toggle = <T>(list: T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item]
