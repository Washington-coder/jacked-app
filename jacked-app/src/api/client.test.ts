import { http as mock, HttpResponse } from 'msw'
import { openSession, refreshSession, useSession } from '@/auth/session'
import { session, user } from '@/test/fixtures'
import { server, url } from '@/test/server'
import { http } from './client'

const authorized = (request: Request, token: string) =>
  request.headers.get('Authorization') === `Bearer ${token}`

const meWith = (token: string) =>
  mock.get(url('/api/me'), ({ request }) =>
    authorized(request, token)
      ? HttpResponse.json(user)
      : HttpResponse.json({ detail: 'x' }, { status: 401 }),
  )

describe('renovação da sessão', () => {
  it('renova uma vez só, mesmo com vários pedidos ao mesmo tempo', async () => {
    let refreshes = 0
    openSession(session(user, 'vencido'))
    server.use(
      meWith('novo'),
      mock.post(url('/api/auth/refresh'), () => {
        refreshes += 1
        return HttpResponse.json(session(user, 'novo'))
      }),
    )

    const results = await Promise.all([1, 2, 3].map(() => http.GET('/api/me')))

    expect(results.map(({ data }) => data?.name)).toEqual(['Ana', 'Ana', 'Ana'])
    expect(refreshes).toBe(1)
    expect(useSession.getState().accessToken).toBe('novo')
  })

  it('repete o pedido com o mesmo corpo', async () => {
    const bodies: unknown[] = []
    openSession(session(user, 'vencido'))
    server.use(
      mock.patch(url('/api/profile'), async ({ request }) => {
        bodies.push(await request.json())
        return authorized(request, 'novo')
          ? HttpResponse.json(user)
          : HttpResponse.json({}, { status: 401 })
      }),
      mock.post(url('/api/auth/refresh'), () => HttpResponse.json(session(user, 'novo'))),
    )

    await http.PATCH('/api/profile', { body: { kcal_goal: 2100 } })

    expect(bodies).toEqual([{ kcal_goal: 2100 }, { kcal_goal: 2100 }])
  })

  it('encerra a sessão quando o cookie não vale mais', async () => {
    openSession(session(user, 'vencido'))
    server.use(
      meWith('novo'),
      mock.post(url('/api/auth/refresh'), () => HttpResponse.json({}, { status: 401 })),
    )

    await expect(http.GET('/api/me')).rejects.toMatchObject({ status: 401 })
    expect(useSession.getState().status).toBe('guest')
  })

  it('sem conexão, mantém a sessão e avisa', async () => {
    openSession(session())
    server.use(mock.post(url('/api/auth/refresh'), () => HttpResponse.error()))

    await expect(refreshSession()).rejects.toMatchObject({ status: 0 })
    expect(useSession.getState().status).toBe('authenticated')
  })
})
