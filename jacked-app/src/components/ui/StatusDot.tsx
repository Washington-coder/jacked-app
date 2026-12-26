import { Check, X } from 'lucide-react'
import type { DayStatus } from '@/api/types'
import { cn } from '@/lib/cn'

export interface StatusLabels {
  done: string
  missed: string
}

const STYLES: Record<DayStatus, string> = {
  done: 'border-good bg-good',
  missed: 'border-bad bg-bad',
  today: 'border-good',
  future: 'border-line',
  rest: 'border-dashed border-line',
}

interface StatusDotProps {
  status: DayStatus
  day: string
  labels: StatusLabels
}

/** Círculo de um dia: verde cumprido, vermelho falhou, contorno verde hoje, cinza futuro. */
export function StatusDot({ status, day, labels }: StatusDotProps) {
  const names: Record<DayStatus, string> = {
    ...labels,
    today: 'hoje',
    future: 'ainda não chegou',
    rest: 'sem compromisso',
  }
  return (
    <span
      role="img"
      aria-label={`${day}, ${names[status]}`}
      className={cn(
        'flex aspect-square w-full max-w-[42px] items-center justify-center rounded-full border-2 text-bg',
        STYLES[status],
      )}
    >
      {status === 'done' && <Check aria-hidden className="size-4" strokeWidth={3.4} />}
      {status === 'missed' && <X aria-hidden className="size-4" strokeWidth={3.4} />}
      {status === 'today' && <span className="text-[13px] font-semibold text-good-text">hoje</span>}
    </span>
  )
}
