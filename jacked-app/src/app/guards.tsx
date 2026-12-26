import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { refreshSession, useSession } from '@/auth/session'
import { ErrorScreen } from '@/components/QueryState'

function Splash() {
  return (
    <div role="status" className="flex min-h-dvh items-center justify-center">
      <span className="animate-pulse display text-[40px]">JackedApp</span>
      <span className="sr-only">Carregando</span>
    </div>
  )
}

/** Descobre se já existe uma sessão antes de escolher a primeira tela. */
export function SessionGate() {
  const status = useSession((state) => state.status)
  const queryClient = useQueryClient()
  const [error, setError] = useState<unknown>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (useSession.getState().status !== 'loading') return
    refreshSession().catch(setError)
  }, [attempt])

  useEffect(() => {
    // Uma sessão que terminou não pode deixar dados na memória para a próxima conta.
    if (status === 'guest') queryClient.clear()
  }, [status, queryClient])

  if (status !== 'loading') return <Outlet />
  if (!error) return <Splash />
  return (
    <div className="mx-auto flex min-h-dvh max-w-[560px]">
      <ErrorScreen
        error={error}
        onRetry={() => {
          setError(null)
          setAttempt(attempt + 1)
        }}
      />
    </div>
  )
}

interface FromState {
  from?: string
}

/** Login e cadastro: quem já entrou vai para a tela que tinha pedido. */
export function GuestOnly() {
  const signedIn = useSession((state) => state.status === 'authenticated')
  const from = (useLocation().state as FromState | null)?.from
  return signedIn ? <Navigate to={from ?? '/'} replace /> : <Outlet />
}

export function RequireAuth() {
  const signedIn = useSession((state) => state.status === 'authenticated')
  const { pathname } = useLocation()
  if (signedIn) return <Outlet />
  return <Navigate to="/entrar" replace state={{ from: pathname } satisfies FromState} />
}

/** As telas do app dependem do plano montado no onboarding. */
export function RequireProfile() {
  const ready = useSession((state) => state.user?.profile != null)
  return ready ? <Outlet /> : <Navigate to="/boas-vindas" replace />
}
