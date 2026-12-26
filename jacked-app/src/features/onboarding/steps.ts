import type { OnboardingInput } from '@/api/types'
import type { OnboardingAnswers } from '@/stores/onboardingDraft'

export const MIN_AGE = 12
export const MAX_AGE = 99

export const STEPS = [
  { slug: 'objetivo', isComplete: (a) => a.goal !== null },
  {
    slug: 'sobre-voce',
    isComplete: (a) =>
      a.name.trim() !== '' && a.age >= MIN_AGE && a.age <= MAX_AGE && a.sex !== null,
  },
  { slug: 'dias', isComplete: (a) => a.trainingDays.length > 0 },
  { slug: 'exercicios', isComplete: () => true },
  { slug: 'cardio', isComplete: (a) => a.noCardio || a.cardios.length > 0 },
] as const satisfies { slug: string; isComplete: (answers: OnboardingAnswers) => boolean }[]

export const SUMMARY = 'resumo'

export type StepSlug = (typeof STEPS)[number]['slug'] | typeof SUMMARY

export const stepPath = (slug: StepSlug) => `/boas-vindas/${slug}`

/**
 * O passo que pode ser mostrado: o pedido no endereço ou, se faltar resposta antes dele, o
 * primeiro incompleto.
 */
export function allowedStep(requested: string | undefined, answers: OnboardingAnswers): StepSlug {
  const order: StepSlug[] = [...STEPS.map((step) => step.slug), SUMMARY]
  const requestedIndex = order.findIndex((slug) => slug === requested)
  const incomplete = STEPS.findIndex((step) => !step.isComplete(answers))
  const limit = incomplete === -1 ? order.length - 1 : incomplete
  return order[Math.min(Math.max(requestedIndex, 0), limit)] ?? 'objetivo'
}

export function toOnboardingInput(answers: OnboardingAnswers): OnboardingInput {
  if (!answers.goal || !answers.sex) throw new Error('O onboarding ainda não está completo')
  return {
    goal: answers.goal,
    name: answers.name.trim(),
    age: answers.age,
    sex: answers.sex,
    training_days: answers.trainingDays,
    favorite_exercises: answers.favorites,
    cardios: answers.cardios,
  }
}
