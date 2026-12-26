import { create } from 'zustand'
import { ApiError, toApiError } from '@/api/errors'
import type { Session, User } from '@/api/types'

interface SessionState {
  /** `loading` até a primeira tentativa de renovar a sessão terminar. */
  status: 'loading' | 'guest' | 'authenticated'
  user: User | null
  /** Fica só na memória. O refresh token está em um cookie que o JavaScript não lê. */
  accessToken: string | null
}

const GUEST: SessionState = { status: 'guest', user: null, accessToken: null }

export const useSession = create<SessionState>(() => ({ ...GUEST, status: 'loading' }))

export function openSession(session: Session) {
  useSession.setState({
    status: 'authenticated',
    user: session.user,
    accessToken: session.access_token,
  })
}

export const closeSession = () => useSession.setState(GUEST)

export const setUser = (user: User) => useSession.setState({ user })

async function requestRefresh(): Promise<string | null> {
  let response: Response
  try {
    response = await fetch(new URL('/api/auth/refresh', location.origin), { method: 'POST' })
  } catch (cause) {
    throw new ApiError(0, undefined, { cause })
  }
  if (response.status === 401) {
    closeSession()
    return null
  }
  if (!response.ok) throw await toApiError(response)
  const session = (await response.json()) as Session
  openSession(session)
  return session.access_token
}

let pending: Promise<string | null> | null = null

/**
 * Troca o cookie de sessão por um novo token de acesso. Pedidos simultâneos dividem a mesma
 * renovação. Devolve `null` quando a pessoa precisa entrar de novo e lança erro sem conexão.
 */
export function refreshSession(): Promise<string | null> {
  pending ??= requestRefresh().finally(() => {
    pending = null
  })
  return pending
}
