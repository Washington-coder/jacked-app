import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { useOnboardingDraft } from '@/stores/onboardingDraft'
import { newUser, session, user as readyUser } from '@/test/fixtures'
import { renderApp } from '@/test/render'
import { server, url } from '@/test/server'
import { allowedStep } from './steps'

const signedInAs = (who: typeof newUser) =>
  server.use(http.post(url('/api/auth/refresh'), () => HttpResponse.json(session(who))))

const answers = {
  goal: 'ganhar-massa',
  name: 'Ana',
  age: 30,
  sex: 'feminino',
  trainingDays: [0, 2],
  favorites: ['crucifixo'],
  cardios: ['remo'],
  noCardio: false,
} as const

describe('allowedStep', () => {
  it('volta para o primeiro passo sem resposta', () => {
    const draft = { ...answers, trainingDays: [], favorites: [], cardios: [] }

    expect(allowedStep('resumo', draft)).toBe('dias')
    expect(allowedStep('objetivo', draft)).toBe('objetivo')
    expect(allowedStep('nada-disso', draft)).toBe('objetivo')
  })
})

describe('onboarding', () => {
  it('só libera o Próximo com o passo respondido', async () => {
    signedInAs(newUser)
    const { user, router } = renderApp('/')

    const next = await screen.findByRole('button', { name: 'Próximo' })
    expect(next).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent('Escolha uma opção')

    await user.click(screen.getByRole('button', { name: /Perder peso/ }))
    await user.click(next)

    expect(router.state.location.pathname).toBe('/boas-vindas/sobre-voce')
    expect(await screen.findByRole('link', { name: 'Anterior' })).toBeInTheDocument()
  })

  it('pesquisa exercícios sem precisar de acento', async () => {
    signedInAs(newUser)
    useOnboardingDraft
      .getState()
      .update({ ...answers, trainingDays: [0], favorites: [], cardios: [] })
    const { user } = renderApp('/boas-vindas/exercicios')

    await user.type(await screen.findByLabelText('Pesquisar exercício'), 'biceps')

    expect(screen.getByRole('button', { name: /Rosca direta/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Supino reto/ })).not.toBeInTheDocument()
  })

  it('envia as respostas do resumo e entra no app', async () => {
    signedInAs(newUser)
    let sent: unknown
    server.use(
      http.put(url('/api/onboarding'), async ({ request }) => {
        sent = await request.json()
        return HttpResponse.json(readyUser)
      }),
      http.get(url('/api/dashboard'), () =>
        HttpResponse.json({ detail: 'fora do ar' }, { status: 500 }),
      ),
    )
    useOnboardingDraft.getState().update({
      ...answers,
      trainingDays: [0, 2],
      favorites: ['crucifixo'],
      cardios: ['remo'],
    })
    const { user, router } = renderApp('/boas-vindas/resumo')

    await user.click(await screen.findByRole('button', { name: 'Começar a treinar' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(sent).toEqual({
      goal: 'ganhar-massa',
      name: 'Ana',
      age: 30,
      sex: 'feminino',
      training_days: [0, 2],
      favorite_exercises: ['crucifixo'],
      cardios: ['remo'],
    })
    await waitFor(() => expect(useOnboardingDraft.getState().goal).toBeNull())
  })
})
