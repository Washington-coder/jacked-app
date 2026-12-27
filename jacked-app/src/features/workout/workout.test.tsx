import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { Workout } from '@/api/types'
import { session, workout } from '@/test/fixtures'
import { MUSCLE_GROUPS } from '@/lib/muscles'
import { renderApp } from '@/test/render'
import { server, url } from '@/test/server'
import { barHint, nextExercise } from './progress'

interface SetBody {
  exercise: string
  position: number
  weight: number
  reps: number
}

/** Uma API de mentira que guarda as séries. */
function fakeWorkoutApi(initial: Workout) {
  let current = initial
  const sent: SetBody[] = []
  server.use(
    http.post(url('/api/auth/refresh'), () => HttpResponse.json(session())),
    http.get(url('/api/workouts/today'), () => HttpResponse.json(current)),
    http.put(url('/api/workouts/7/sets'), async ({ request }) => {
      const body = (await request.json()) as SetBody
      sent.push(body)
      const exercises = current.exercises.map((exercise) =>
        exercise.slug === body.exercise
          ? { ...exercise, done: [...exercise.done, body] }
          : exercise,
      )
      current = { ...current, exercises, done_sets: current.done_sets + 1 }
      return HttpResponse.json(current)
    }),
  )
  return sent
}

describe('progresso do treino', () => {
  it('acha o próximo exercício incompleto e volta ao começo da lista', () => {
    expect(nextExercise(workout, 'supino-reto')?.slug).toBe('crucifixo')
    expect(nextExercise(workout, 'crucifixo')?.slug).toBe('supino-reto')
  })

  it('calcula as anilhas de cada lado', () => {
    expect(barHint(42.5)).toEqual({ plates: 11.25 })
    expect(barHint(20)).toBeNull()
  })
})

describe('registrar série', () => {
  it('grava carga e repetições, mostra o descanso e passa para o próximo exercício', async () => {
    const sent = fakeWorkoutApi(workout)
    const { user } = renderApp('/treino/series')

    expect(await screen.findByRole('heading', { name: 'Supino reto' })).toBeInTheDocument()
    expect(screen.getByText('barra 20 kg + 10 kg de cada lado')).toBeInTheDocument()
    expect(screen.getByText('40 kg × 8')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Aumentar carga' }))
    await user.click(screen.getByRole('button', { name: 'Diminuir repetições' }))
    await user.click(screen.getByRole('button', { name: 'Concluir série 1' }))

    const second = await screen.findByRole('button', { name: 'Concluir série 2' })
    expect(sent[0]).toEqual({ exercise: 'supino-reto', position: 0, weight: 42.5, reps: 7 })
    expect(screen.getByRole('timer')).toHaveTextContent('Descanso 1:30')
    const sets = within(screen.getByRole('list', { name: 'Séries' }))
    expect(sets.getByText('42,5 × 7')).toBeInTheDocument()

    const dots = within(screen.getByRole('list', { name: 'Exercícios do treino' }))
    expect(dots.getByRole('listitem', { name: '1, agora' })).toBeInTheDocument()

    await user.click(second)
    expect(await dots.findByRole('listitem', { name: '1, concluído' })).toBeInTheDocument()
    expect(dots.getByRole('listitem', { name: '2, a fazer' })).toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: 'Próximo: Crucifixo' }))

    expect(await screen.findByRole('heading', { name: 'Crucifixo' })).toBeInTheDocument()
    expect(screen.getByText('Primeira vez neste exercício')).toBeInTheDocument()
  })

  it('anda pelos exercícios nos dois sentidos, sem precisar terminar as séries', async () => {
    const sent = fakeWorkoutApi(workout)
    const { user } = renderApp('/treino/series')

    const back = () => screen.getByRole('button', { name: 'Exercício anterior' })
    const forward = () => screen.getByRole('button', { name: 'Próximo exercício' })
    await screen.findByRole('heading', { name: 'Supino reto' })
    expect(back()).toBeDisabled()

    await user.click(forward())
    expect(await screen.findByRole('heading', { name: 'Crucifixo' })).toBeInTheDocument()
    expect(forward()).toBeDisabled()

    await user.click(back())
    expect(await screen.findByRole('heading', { name: 'Supino reto' })).toBeInTheDocument()
    expect(sent).toEqual([])
  })

  it('pergunta antes de finalizar com séries faltando', async () => {
    fakeWorkoutApi({ ...workout, done_sets: 1 })
    const { user } = renderApp('/treino')

    await user.click(await screen.findByRole('button', { name: 'Finalizar treino' }))

    expect(await screen.findByRole('dialog', { name: 'Finalizar agora?' })).toHaveTextContent(
      'Faltam 2 séries',
    )
  })

  it('sem treino aberto, volta para a lista', async () => {
    fakeWorkoutApi({ ...workout, id: null, state: 'planned' })
    const { router } = renderApp('/treino/series')

    await waitFor(() => expect(router.state.location.pathname).toBe('/treino'))
    expect(await screen.findByRole('button', { name: 'Adiantar este treino' })).toBeInTheDocument()
  })
})

it('finaliza, abre o resumo e só então atualiza os dados', async () => {
  fakeWorkoutApi({ ...workout, done_sets: 1 })
  server.use(
    http.post(url('/api/workouts/7/finish'), () =>
      HttpResponse.json({ ...workout, state: 'finished' }),
    ),
    http.get(url('/api/workouts/7/summary'), () =>
      HttpResponse.json({ detail: 'fora do ar' }, { status: 500 }),
    ),
  )
  const { user, router } = renderApp('/treino')

  await user.click(await screen.findByRole('button', { name: 'Finalizar treino' }))
  await user.click(await screen.findByRole('button', { name: 'Finalizar mesmo assim' }))

  await waitFor(() => expect(router.state.location.pathname).toBe('/treino/7/concluido'))
})

it('o resumo mostra exercícios, séries e o que falta treinar na semana', async () => {
  server.use(
    http.post(url('/api/auth/refresh'), () => HttpResponse.json(session())),
    http.get(url('/api/workouts/7/summary'), () =>
      HttpResponse.json({
        id: 7,
        date: '2026-12-07',
        title: 'Peito',
        exercise_count: 2,
        set_count: 3,
        streak: { current: 1, record: 5 },
        week_groups: MUSCLE_GROUPS.filter((group) => group !== 'abdomen'),
      }),
    ),
  )
  renderApp('/treino/7/concluido')

  expect(await screen.findByText('Treino de peito, 7 de dezembro')).toBeInTheDocument()
  expect(screen.getByText('exercícios')).toBeInTheDocument()
  expect(screen.getByText('9 de 10')).toBeInTheDocument()
  const missing = within(screen.getByRole('list', { name: 'Ainda faltam nesta semana' }))
  expect(missing.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Abdômen'])
})
