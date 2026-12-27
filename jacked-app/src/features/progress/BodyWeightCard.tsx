import { CalendarDays, Scale } from 'lucide-react'
import { useState } from 'react'
import type { Progress } from '@/api/types'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Button } from '@/components/ui/Button'
import { Card, CardTitle } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { compactDate, fullDate } from '@/lib/dates'
import { formatKg, formatSigned } from '@/lib/format'
import { BodyWeightSheet } from './BodyWeightSheet'
import { LineChart } from './LineChart'
import { periodLabel, trendColor } from './periods'

function ChangeTile({ value, unit }: { value: number; unit: string }) {
  return (
    <p
      className={cn(
        'min-w-0 flex-1 rounded-[14px] px-1.5 pt-4 pb-3.5 text-center display text-[54px] leading-[0.9] whitespace-nowrap',
        trendColor(value, 'card'),
        value > 0 && 'bg-good-surface',
        value < 0 && 'bg-bad-surface',
        value === 0 && 'bg-inner',
      )}
    >
      {formatSigned(value)}
      <span className="ml-1 text-[32px]">{unit}</span>
    </p>
  )
}

function DateMark({ date }: { date: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <CalendarDays aria-hidden className="size-4.5 text-link" />
      {compactDate(date)}
    </span>
  )
}

export function BodyWeightCard({ progress }: { progress: Progress }) {
  const { points, change_kg, change_percent } = progress.body
  const [chosen, setChosen] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  const selected = Math.min(chosen ?? Infinity, points.length - 1)
  const point = points[selected]
  const first = points[0]
  const last = points.at(-1)
  return (
    <Card className="flex flex-col gap-7">
      <CardTitle className="text-center">Peso corporal</CardTitle>
      {point && first && last ? (
        <>
          <div
            aria-live="polite"
            className="-mt-2 flex flex-col items-center gap-4.5 rounded-[14px] bg-bg px-3 pt-7 pb-6 text-center"
          >
            <p className="display text-[116px] leading-[0.8] whitespace-nowrap text-weight">
              <AnimatedNumber value={point.value} format={formatKg} />
              <span className="ml-1 text-[56px]">kg</span>
            </p>
            <p className="mt-1.5 flex items-center gap-2 text-lg leading-tight font-semibold">
              <CalendarDays aria-hidden className="size-4.5 text-link" />
              {fullDate(point.date)}
            </p>
          </div>
          {points.length > 1 && (
            <>
              <div>
                <p className="text-center text-base text-muted">Mudança em</p>
                <p className="mt-2.5 text-center display text-[52px] leading-none">
                  {periodLabel(progress.period)}
                </p>
                <p className="mt-5 mb-6 flex items-center gap-2.5 text-base font-semibold whitespace-nowrap">
                  <DateMark date={first.date} />
                  <span className="flex flex-1 items-center gap-1.5 text-sm font-medium text-muted">
                    <span aria-hidden className="h-0.5 flex-1 bg-line" />
                    até
                    <span aria-hidden className="h-0.5 flex-1 bg-line" />
                  </span>
                  <DateMark date={last.date} />
                </p>
                <div className="flex gap-2.5">
                  <ChangeTile value={change_percent ?? 0} unit="%" />
                  <ChangeTile value={change_kg ?? 0} unit="kg" />
                </div>
              </div>
              <LineChart
                tone="card"
                label="Peso corporal"
                points={points}
                start={progress.start}
                end={progress.end}
                selected={selected}
                onSelect={setChosen}
                format={(value) => `${formatKg(value)} kg`}
                height={130}
              />
            </>
          )}
        </>
      ) : (
        <p className="-mt-4 text-center text-base leading-snug text-muted">
          Registre seu peso para acompanhar a mudança ao longo do tempo.
        </p>
      )}
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <Scale aria-hidden className="size-5" />
        Registrar peso de hoje
      </Button>
      <BodyWeightSheet
        open={open}
        onOpenChange={setOpen}
        initial={last?.value ?? 70}
        onSaved={() => setChosen(null)}
      />
    </Card>
  )
}
