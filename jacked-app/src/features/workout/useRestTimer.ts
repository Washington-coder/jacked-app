import { useCallback, useEffect, useState } from 'react'

export const REST_SECONDS = 90

/** Contagem do descanso. Usa o horário final, para continuar certa com a tela bloqueada. */
export function useRestTimer() {
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [remaining, setRemaining] = useState(0)

  useEffect(() => {
    if (endsAt === null) return
    const id = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setRemaining(seconds)
      if (seconds === 0) setEndsAt(null)
    }, 250)
    return () => window.clearInterval(id)
  }, [endsAt])

  const start = useCallback(() => {
    setRemaining(REST_SECONDS)
    setEndsAt(Date.now() + REST_SECONDS * 1000)
  }, [])
  const stop = useCallback(() => {
    setRemaining(0)
    setEndsAt(null)
  }, [])

  return { remaining, start, stop }
}
