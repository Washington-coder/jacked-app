import { useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { setUser } from '@/auth/session'
import { api } from './client'
import type { Exercise, Period, User, Workout } from './types'

const DASHBOARD = ['get', '/api/dashboard'] as const
const TODAY_WORKOUT = ['get', '/api/workouts/today'] as const
const PROGRESS = ['get', '/api/progress'] as const
const MEALS_TODAY = ['get', '/api/meals/today'] as const
const MEALS_HISTORY = ['get', '/api/meals/history'] as const
const MEALS_RECENT = ['get', '/api/meals/recent'] as const

function useInvalidate() {
  const queryClient = useQueryClient()
  return (...keys: (readonly string[])[]) =>
    Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })))
}

export const useCatalog = () => {
  const query = api.useQuery('get', '/api/catalog', {}, { staleTime: Infinity })
  const exercises = useMemo(
    () => new Map<string, Exercise>(query.data?.exercises.map((e) => [e.slug, e])),
    [query.data],
  )
  const cardios = useMemo(
    () => new Map<string, string>(query.data?.cardios.map((c) => [c.slug, c.name])),
    [query.data],
  )
  return { ...query, exercises, cardios }
}

export const useDashboard = () => api.useQuery('get', '/api/dashboard')

export const useTodayWorkout = () => api.useQuery('get', '/api/workouts/today')

export const useWorkoutSummary = (id: number) =>
  api.useQuery('get', '/api/workouts/{workout_id}/summary', {
    params: { path: { workout_id: id } },
  })

export const useProgress = (period: Period) =>
  api.useQuery(
    'get',
    '/api/progress',
    { params: { query: { period } } },
    { placeholderData: (previous) => previous },
  )

export const useDietToday = () => api.useQuery('get', '/api/meals/today')

export const useDietHistory = () => api.useQuery('get', '/api/meals/history')

export const useRecentMeals = () => api.useQuery('get', '/api/meals/recent')

/** Mudou algo que aparece na tela inicial e no treino. */
function useWorkoutCache() {
  const queryClient = useQueryClient()
  const invalidate = useInvalidate()
  return {
    save: (workout: Workout) => {
      queryClient.setQueryData(TODAY_WORKOUT, workout)
      void invalidate(DASHBOARD)
    },
    refresh: () => invalidate(DASHBOARD, TODAY_WORKOUT, PROGRESS),
  }
}

export function useStartWorkout() {
  const cache = useWorkoutCache()
  return api.useMutation('post', '/api/workouts/start', { onSuccess: cache.save })
}

export function useSaveSet() {
  const cache = useWorkoutCache()
  return api.useMutation('put', '/api/workouts/{workout_id}/sets', { onSuccess: cache.save })
}

export function useUndoSet() {
  const cache = useWorkoutCache()
  return api.useMutation('delete', '/api/workouts/{workout_id}/sets/{exercise}/last', {
    onSuccess: cache.save,
  })
}

export const useFinishWorkout = () => api.useMutation('post', '/api/workouts/{workout_id}/finish')

export const useRefreshWorkouts = () => useWorkoutCache().refresh

export function useLogCardio() {
  const cache = useWorkoutCache()
  return api.useMutation('put', '/api/cardio/today', { onSuccess: cache.refresh })
}

export function useUndoCardio() {
  const cache = useWorkoutCache()
  return api.useMutation('delete', '/api/cardio/today', { onSuccess: cache.refresh })
}

export function useSaveBodyWeight() {
  const invalidate = useInvalidate()
  return api.useMutation('put', '/api/body-weight/today', { onSuccess: () => invalidate(PROGRESS) })
}

export function useSaveOnboarding() {
  const cache = useWorkoutCache()
  const invalidate = useInvalidate()
  return api.useMutation('put', '/api/onboarding', {
    onSuccess: async (user: User) => {
      setUser(user)
      await Promise.all([cache.refresh(), invalidate(MEALS_TODAY, MEALS_HISTORY)])
    },
  })
}

export function useSaveKcalGoal() {
  const invalidate = useInvalidate()
  return api.useMutation('patch', '/api/profile', {
    onSuccess: async (user: User) => {
      setUser(user)
      await invalidate(MEALS_TODAY, MEALS_HISTORY, DASHBOARD)
    },
  })
}

export const useEstimatePlate = () => api.useMutation('post', '/api/meals/estimate')

export function useSaveMeal() {
  const invalidate = useInvalidate()
  return api.useMutation('post', '/api/meals', {
    onSuccess: () => invalidate(MEALS_TODAY, MEALS_HISTORY, MEALS_RECENT, DASHBOARD),
  })
}

export function useDeleteMeal() {
  const invalidate = useInvalidate()
  return api.useMutation('delete', '/api/meals/{meal_id}', {
    onSuccess: () => invalidate(MEALS_TODAY, MEALS_HISTORY, MEALS_RECENT, DASHBOARD),
  })
}
