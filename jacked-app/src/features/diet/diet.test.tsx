import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { Estimate } from '@/api/types'
import { diet, session } from '@/test/fixtures'
import { renderApp } from '@/test/render'
import { server, url } from '@/test/server'

const estimate: Estimate = {
  source: 'tabela',
  description: 'Arroz e jambu',
  grams: 200,
  kcal: 278,
  items: [
    { name: 'Arroz branco', grams: 100, kcal_per_100g: 128, kcal: 128, recognized: true },
    { name: 'Jambu', grams: 100, kcal_per_100g: 150, kcal: 150, recognized: false },
  ],
}

beforeEach(() => {
  server.use(
    http.post(url('/api/auth/refresh'), () => HttpResponse.json(session())),
    http.get(url('/api/meals/today'), () => HttpResponse.json(diet)),
    http.get(url('/api/meals/recent'), () =>
      HttpResponse.json([{ description: 'Arroz e jambu', grams: 200 }]),
    ),
  )
})

describe('adicionar comida', () => {
  it('estima o prato, recalcula na hora e salva os pesos corrigidos', async () => {
    let saved: unknown
    server.use(
      http.post(url('/api/meals/estimate'), () => HttpResponse.json(estimate)),
      http.post(url('/api/meals'), async ({ request }) => {
        saved = await request.json()
        return HttpResponse.json(
          {
            id: 1,
            created_at: '2026-12-07T12:00:00Z',
            meal_type: 'almoco',
            description: 'Arroz e jambu',
            grams: 190,
            kcal: 265,
          },
          { status: 201 },
        )
      }),
    )
    const { user, router } = renderApp('/dieta/adicionar')

    await user.click(await screen.findByRole('button', { name: 'Almoço' }))
    const recent = await screen.findByRole('button', { name: /Arroz e jambu/ })
    await user.click(recent)
    expect(recent).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByLabelText('Peso do prato')).toHaveValue('200')
    await user.click(screen.getByRole('button', { name: 'Calcular calorias' }))

    expect(await screen.findByText('kcal em 200 g')).toBeInTheDocument()
    expect(screen.getByText('Não conheço, usei uma média')).toBeInTheDocument()
    expect(screen.getByText('1.222')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Diminuir Arroz branco' }))
    expect(screen.getByText('kcal em 190 g')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Salvar no almoço' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/dieta'))
    expect(saved).toEqual({
      meal_type: 'almoco',
      description: 'Arroz e jambu',
      items: [
        { name: 'Arroz branco', grams: 90, kcal_per_100g: 128 },
        { name: 'Jambu', grams: 100, kcal_per_100g: 150 },
      ],
    })
  })

  it('no modo item por item, mostra as calorias de cada comida pelo peso', async () => {
    server.use(
      http.post(url('/api/meals/estimate/items'), () =>
        HttpResponse.json({ ...estimate, items: estimate.items.slice(0, 1) }),
      ),
    )
    const { user } = renderApp('/dieta/adicionar')

    await user.click(await screen.findByRole('button', { name: 'Item por item' }))
    expect(screen.getByRole('button', { name: 'Salvar comida' })).toBeDisabled()
    await user.type(screen.getByLabelText('Comida 1'), 'arroz')
    await user.clear(screen.getByLabelText('Peso da comida 1, em gramas'))
    await user.type(screen.getByLabelText('Peso da comida 1, em gramas'), '250')

    await waitFor(() =>
      expect(screen.getByLabelText('Calorias da comida 1')).toHaveTextContent('320'),
    )
    expect(screen.getByRole('button', { name: 'Salvar comida' })).toBeEnabled()
  })

  it('sem estimativa, a tela de calorias volta para a descrição', async () => {
    const { router } = renderApp('/dieta/calorias')

    await waitFor(() => expect(router.state.location.pathname).toBe('/dieta/adicionar'))
  })
})
