import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { newUser, session } from '@/test/fixtures'
import { renderApp } from '@/test/render'
import { server, url } from '@/test/server'

beforeEach(() => {
  server.use(http.post(url('/api/auth/refresh'), () => HttpResponse.json({}, { status: 401 })))
})

describe('login e cadastro', () => {
  it('manda para o login quem tenta abrir uma tela protegida', async () => {
    const { router } = renderApp('/dieta')

    expect(await screen.findByRole('heading', { name: 'Bora treinar' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/entrar')
  })

  it('valida os campos antes de chamar a API', async () => {
    const { user } = renderApp('/cadastro')

    await user.type(await screen.findByLabelText('Email'), 'ana')
    await user.type(screen.getByLabelText('Senha'), '123')
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(await screen.findByText(/Digite um email válido/)).toBeInTheDocument()
    expect(screen.getByText('Use pelo menos 8 caracteres')).toBeInTheDocument()
  })

  it('mostra a mensagem da API quando a senha está errada', async () => {
    server.use(
      http.post(url('/api/auth/login'), () =>
        HttpResponse.json({ detail: 'Email ou senha incorretos' }, { status: 401 }),
      ),
    )
    const { user } = renderApp('/entrar')

    await user.type(await screen.findByLabelText('Email'), 'ana@example.com')
    await user.type(screen.getByLabelText('Senha'), 'errada')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou senha incorretos')
  })

  it('depois do cadastro, começa o onboarding', async () => {
    server.use(
      http.post(url('/api/auth/register'), () =>
        HttpResponse.json(session(newUser), { status: 201 }),
      ),
    )
    const { user, router } = renderApp('/cadastro')

    await user.type(await screen.findByLabelText('Email'), 'ana@example.com')
    await user.type(screen.getByLabelText('Senha'), 'senha-forte')
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/boas-vindas/objetivo'))
  })

  it('deixa o botão do Google desligado enquanto a API não oferecer', async () => {
    renderApp('/entrar')

    expect(await screen.findByRole('button', { name: /Google/ })).toBeDisabled()
  })
})
