import type { Dashboard } from '@/api/types'
import { plural } from '@/lib/format'
import { Flame } from './Flame'

interface StreakPanelProps {
  streak: Dashboard['streak']
  /** Frase de parabéns quando a sequência está de pé. */
  praise: string
  /** Destaca a frase, para a hora em que o treino acaba. */
  celebrate?: boolean
}

function recordText({ current, record }: Dashboard['streak']) {
  const missing = record - current
  if (record === 0) return 'Seu primeiro treino já acende o fogo.'
  if (missing <= 0) return 'Este é o seu recorde.'
  return `${plural(missing, 'Falta', 'Faltam')} ${missing} para igualar seu recorde de ${record}.`
}

export function StreakPanel({ streak, praise, celebrate = false }: StreakPanelProps) {
  const active = streak.current > 0
  return (
    <>
      <div>
        <h2 className="text-[17px] font-semibold">Strikes</h2>
        <div className="-mt-3.5">
          <Flame count={streak.current} />
        </div>
        <p className="mt-2.5 text-center text-base text-muted">
          {plural(streak.current, 'treino seguido', 'treinos seguidos')}
        </p>
      </div>
      <div className="text-center">
        <p
          className={
            celebrate
              ? 'display text-[34px] leading-tight'
              : 'text-lg leading-snug font-semibold text-balance'
          }
        >
          {active ? praise : streak.record > 0 ? 'Bora recomeçar a sequência!' : 'Bora começar?'}
        </p>
        <p className="mt-1 text-[15px] text-muted">{recordText(streak)}</p>
      </div>
    </>
  )
}
