import type { DayStatus } from '@/api/types'
import { WEEKDAYS, weekdayOf } from '@/lib/dates'
import { StatusDot, type StatusLabels } from './ui/StatusDot'

interface WeekDotsProps {
  days: { date: string; status: DayStatus }[]
  labels: StatusLabels
}

/** Os sete dias da semana, de segunda a domingo. */
export function WeekDots({ days, labels }: WeekDotsProps) {
  return (
    <ol className="flex gap-1.5" aria-label="Semana">
      {days.map(({ date, status }, index) => (
        <li key={date} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
          <span aria-hidden className="text-[13px] text-muted">
            {WEEKDAYS[index]?.short}
          </span>
          <StatusDot status={status} day={weekdayOf(date).long} labels={labels} />
        </li>
      ))}
    </ol>
  )
}
