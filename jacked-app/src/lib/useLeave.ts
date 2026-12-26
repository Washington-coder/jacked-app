import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'

/**
 * Sai da tela e só depois limpa o que ela usava. Limpar com a tela ainda aberta
 * faria a proteção dela mandar a pessoa para outro lugar.
 */
export function useLeave() {
  const navigate = useNavigate()
  const cleanup = useRef<(() => void) | null>(null)

  useEffect(
    () => () => {
      cleanup.current?.()
      cleanup.current = null
    },
    [],
  )

  return (to: string, afterLeaving: () => void) => {
    cleanup.current = afterLeaving
    void navigate(to, { replace: true })
  }
}
