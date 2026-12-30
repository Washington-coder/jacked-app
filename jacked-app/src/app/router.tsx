import { createBrowserRouter, type RouteObject } from 'react-router'
import { GuestOnly, RequireAuth, RequireProfile, SessionGate } from './guards'
import { RootLayout, TabsLayout } from './layouts'
import { NotFoundPage, RouteErrorPage } from './pages'

export const routes: RouteObject[] = [
  {
    Component: SessionGate,
    ErrorBoundary: RouteErrorPage,
    HydrateFallback: () => null,
    children: [
      {
        Component: RootLayout,
        children: [
          {
            Component: GuestOnly,
            children: [
              {
                path: 'entrar',
                lazy: async () => ({
                  Component: (await import('@/features/auth/LoginPage')).LoginPage,
                }),
              },
              {
                path: 'cadastro',
                lazy: async () => ({
                  Component: (await import('@/features/auth/RegisterPage')).RegisterPage,
                }),
              },
            ],
          },
          {
            Component: RequireAuth,
            children: [
              {
                path: 'boas-vindas/:step?',
                lazy: async () => ({
                  Component: (await import('@/features/onboarding/OnboardingPage')).OnboardingPage,
                }),
              },
              {
                Component: RequireProfile,
                children: [
                  {
                    id: 'tabs',
                    Component: TabsLayout,
                    children: [
                      {
                        index: true,
                        lazy: async () => ({
                          Component: (await import('@/features/dashboard/DashboardPage'))
                            .DashboardPage,
                        }),
                      },
                      {
                        path: 'treino',
                        lazy: async () => ({
                          Component: (await import('@/features/workout/WorkoutPage')).WorkoutPage,
                        }),
                      },
                      {
                        path: 'evolucao',
                        lazy: async () => ({
                          Component: (await import('@/features/progress/ProgressPage'))
                            .ProgressPage,
                        }),
                      },
                      {
                        path: 'dieta',
                        lazy: async () => ({
                          Component: (await import('@/features/diet/DietPage')).DietPage,
                        }),
                      },
                    ],
                  },
                  {
                    path: 'treino/series',
                    lazy: async () => ({
                      Component: (await import('@/features/workout/SetsPage')).SetsPage,
                    }),
                  },
                  {
                    path: 'treino/:id/concluido',
                    lazy: async () => ({
                      Component: (await import('@/features/workout/SummaryPage')).SummaryPage,
                    }),
                  },
                  {
                    path: 'dieta/adicionar',
                    lazy: async () => ({
                      Component: (await import('@/features/diet/AddMealPage')).AddMealPage,
                    }),
                  },
                  {
                    path: 'dieta/calorias',
                    lazy: async () => ({
                      Component: (await import('@/features/diet/EstimatePage')).EstimatePage,
                    }),
                  },
                  {
                    path: 'dieta/historico',
                    lazy: async () => ({
                      Component: (await import('@/features/diet/HistoryPage')).HistoryPage,
                    }),
                  },
                  {
                    path: 'exercicios',
                    lazy: async () => ({
                      Component: (await import('@/features/exercises/ExercisesPage')).ExercisesPage,
                    }),
                  },
                ],
              },
            ],
          },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
]

export const createRouter = () => createBrowserRouter(routes)
