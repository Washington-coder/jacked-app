import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { catalog } from './fixtures'

export const url = (path: string) => `${location.origin}${path}`

/** Respostas comuns a quase toda tela. Cada teste acrescenta as suas com `server.use`. */
export const server = setupServer(
  http.get(url('/api/auth/providers'), () => HttpResponse.json({ password: true, google: false })),
  http.get(url('/api/catalog'), () => HttpResponse.json(catalog)),
)
