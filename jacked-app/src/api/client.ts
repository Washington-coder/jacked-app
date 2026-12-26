import createFetchClient from 'openapi-fetch'
import createClient from 'openapi-react-query'
import { refreshSession, useSession } from '@/auth/session'
import { ApiError, toApiError } from './errors'
import type { paths } from './schema'

export const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

function send(request: Request, token: string | null) {
  request.headers.set('X-Timezone', timezone)
  if (token) request.headers.set('Authorization', `Bearer ${token}`)
  // Lido a cada chamada para que os testes possam trocar o fetch.
  return globalThis.fetch(request)
}

/** Envia o pedido e, se o token de acesso venceu, renova a sessão e tenta mais uma vez. */
export async function authorizedFetch(request: Request): Promise<Response> {
  // Login e cadastro também respondem 401 e 409, mas não dependem de uma sessão.
  if (new URL(request.url).pathname.startsWith('/api/auth/')) return send(request, null)
  const retry = request.clone()
  const response = await send(request, useSession.getState().accessToken)
  if (response.status !== 401) return response
  const token = await refreshSession()
  return token ? send(retry, token) : response
}

export const http = createFetchClient<paths>({
  baseUrl: globalThis.location.origin,
  fetch: authorizedFetch,
})

http.use({
  async onResponse({ response }) {
    if (!response.ok) throw await toApiError(response)
  },
  onError({ error }) {
    return error instanceof ApiError ? error : new ApiError(0, undefined, { cause: error })
  },
})

/** Hooks do TanStack Query com os tipos da API. */
export const api = createClient(http)
