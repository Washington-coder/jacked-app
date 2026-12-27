import { useState, type ReactNode } from 'react'
import { useCatalog } from '@/api/queries'
import type { Progress } from '@/api/types'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Card, CardTitle } from '@/components/ui/Card'
import { cn } from '@/lib/cn'
import { compactDate } from '@/lib/dates'
import { formatKg, formatSigned, plural } from '@/lib/format'
import { MUSCLE_NAMES, type MuscleGroup } from '@/lib/muscles'
import { LineChart } from './LineChart'
import { periodLabel, trendColor } from './periods'

type Group = Progress['groups'][number]
type ExerciseProgress = Group['exercises'][number]

const unitColor = ({ unit }: ExerciseProgress) => (unit === 'kg' ? 'text-weight' : 'text-reps')
const unitText = ({ unit }: ExerciseProgress) => (unit === 'kg' ? ' kg' : ' reps')

interface PanelProps {
  progress: Progress
  title: string
}

/** Média do grupo: o número grande é o aumento em %. */
function AveragePanel({ progress, title, group }: PanelProps & { group: Group }) {
  const last = group.average.length - 1
  const [selected, setSelected] = useState(last)
  const point = group.average[selected]
  if (!point) return null
  const count = group.exercises.length
  return (
    <Card tone="brand" className="flex flex-col gap-3.5">
      <CardTitle className="text-center">{title}</CardTitle>
      <div
        aria-live="polite"
        className="flex flex-col items-center gap-3 rounded-[14px] bg-brand-deep px-3 pt-5.5 pb-4.5 text-center"
      >
        <p
          className={cn(
            'display text-[116px] leading-[0.8] whitespace-nowrap',
            trendColor(Math.round(point.value), 'brand'),
          )}
        >
          <AnimatedNumber value={Math.round(point.value)} format={formatSigned} />
          <span className="ml-1 text-[56px]">%</span>
        </p>
        <p className="mt-1.5 text-lg leading-tight font-semibold">
          {selected === last
            ? `em ${periodLabel(progress.period)}`
            : `até ${compactDate(point.date)}`}
        </p>
        <p className="-mt-1.5 text-[15px]">
          {count === 1 ? '1 exercício' : `média de ${count} exercícios`}
        </p>
      </div>
      <LineChart
        tone="brand"
        label={`${title}, em porcentagem`}
        points={group.average}
        start={progress.start}
        end={progress.end}
        selected={selected}
        onSelect={setSelected}
        format={(value) => `${formatSigned(value)}%`}
        height={170}
      />
    </Card>
  )
}

/** Um exercício: o número grande é a carga (ou as repetições, se for sem carga). */
function ExercisePanel({ progress, title, exercise }: PanelProps & { exercise: ExerciseProgress }) {
  const [selected, setSelected] = useState(exercise.points.length - 1)
  const point = exercise.points[selected]
  if (!point) return null
  const change = (exercise.points.at(-1)?.value ?? 0) - (exercise.points[0]?.value ?? 0)
  return (
    <Card tone="brand" className="flex flex-col gap-3.5">
      <CardTitle className="text-center">{title}</CardTitle>
      <div
        aria-live="polite"
        className="flex flex-col items-center gap-3 rounded-[14px] bg-brand-deep px-3 pt-5.5 pb-4.5 text-center"
      >
        <p
          className={cn(
            'display text-[116px] leading-[0.8] whitespace-nowrap',
            unitColor(exercise),
          )}
        >
          <AnimatedNumber value={point.value} format={formatKg} />
          <span className="ml-1 text-[56px]">{exercise.unit}</span>
        </p>
        <p className="mt-1.5 text-lg leading-tight font-semibold">em {compactDate(point.date)}</p>
        <p className={cn('-mt-1.5 text-[15px] font-semibold', trendColor(change, 'brand'))}>
          {formatSigned(change)}
          {unitText(exercise)} em {periodLabel(progress.period)}
        </p>
      </div>
      <LineChart
        tone="brand"
        label={`Evolução de ${title}`}
        points={exercise.points}
        start={progress.start}
        end={progress.end}
        selected={selected}
        onSelect={setSelected}
        format={(value) => formatKg(value) + unitText(exercise)}
        height={170}
      />
    </Card>
  )
}

/** De quanto para quanto, na cor de carga ou de repetições. */
function Range({ item }: { item: ExerciseProgress }) {
  const value = (point: { value: number } | undefined) => (
    <span className={cn('font-semibold', unitColor(item))}>
      {formatKg(point?.value ?? 0)}
      {unitText(item)}
    </span>
  )
  return (
    <>
      {value(item.points[0])} para {value(item.points.at(-1))}
    </>
  )
}

function ProgressRow({
  name,
  detail,
  change,
  selected,
  onSelect,
}: {
  name: string
  detail: ReactNode
  change: number
  selected: boolean
  onSelect: () => void
}) {
  const percent = Math.round(change)
  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={cn(
          '-mx-2.5 flex min-h-15.5 w-[calc(100%+20px)] items-center gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors',
          selected ? 'bg-divider' : 'hover:bg-inner',
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] leading-tight font-semibold">{name}</span>
          <span className="mt-0.5 block text-sm text-muted">{detail}</span>
        </span>
        <span
          className={cn('flex-none display text-[26px] leading-none', trendColor(percent, 'card'))}
        >
          {formatSigned(percent)}%
        </span>
      </button>
    </li>
  )
}

interface GroupProgressProps {
  group: MuscleGroup
  progress: Progress
}

export function GroupProgress({ group, progress }: GroupProgressProps) {
  const { exercises: catalog } = useCatalog()
  const [slug, setSlug] = useState<string | null>(null)
  const data = progress.groups.find((item) => item.group === group)
  const name = MUSCLE_NAMES[group].toLowerCase()

  if (!data || data.exercises.length === 0) {
    return (
      <Card tone="brand" className="py-10 text-center">
        <CardTitle>Ainda não há treinos de {name}</CardTitle>
        <p className="mt-2 text-base leading-snug">
          Registre um treino com exercícios de {name} e a evolução aparece aqui.
        </p>
      </Card>
    )
  }

  const nameOf = (item: string) => catalog.get(item)?.name ?? item
  const exercise = data.exercises.find((item) => item.slug === slug)
  const count = data.exercises.length
  return (
    <>
      {exercise ? (
        <ExercisePanel
          key={exercise.slug}
          progress={progress}
          title={nameOf(exercise.slug)}
          exercise={exercise}
        />
      ) : (
        <AveragePanel progress={progress} title={`Evolução de ${name}`} group={data} />
      )}
      <Card className="pb-2">
        <CardTitle>O que entra na média</CardTitle>
        <p className="mt-1 mb-2.5 text-[15px] leading-snug text-muted">
          Toque em um exercício para ver a carga dele no gráfico.
        </p>
        <ul>
          <ProgressRow
            name="Média do grupo"
            detail={`${count} ${plural(count, 'exercício', 'exercícios')}`}
            change={data.change_percent ?? 0}
            selected={!exercise}
            onSelect={() => setSlug(null)}
          />
          {data.exercises.map((item) => (
            <ProgressRow
              key={item.slug}
              name={nameOf(item.slug)}
              detail={<Range item={item} />}
              change={item.change_percent}
              selected={item === exercise}
              onSelect={() => setSlug(item.slug)}
            />
          ))}
        </ul>
      </Card>
    </>
  )
}
