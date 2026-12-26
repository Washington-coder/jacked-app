import { useState } from 'react'
import type { Dashboard } from '@/api/types'
import { BodyPair } from '@/components/body/BodyPair'
import { Card, CardTitle } from '@/components/ui/Card'
import { ChoiceChips } from '@/components/ui/ChoiceChips'
import { cn } from '@/lib/cn'
import { relativeDay } from '@/lib/dates'
import { MUSCLE_GROUPS, MUSCLE_NAMES, toMuscleGroups, type MuscleGroup } from '@/lib/muscles'

type Muscle = Dashboard['muscles'][number]

function describe(muscle: Muscle | undefined, today: string) {
  if (muscle?.trained_on) {
    const day = relativeDay(muscle.trained_on, today)
    if (day === 'hoje') return 'treinado hoje'
    const weekend = day === 'sábado' || day === 'domingo'
    return `treinado ${weekend ? 'no' : 'na'} ${day}`
  }
  if (muscle?.planned_for) return `previsto para ${relativeDay(muscle.planned_for, today)}`
  return 'fora do seu plano'
}

interface MusclesCardProps {
  muscles: Muscle[]
  today: string
}

export function MusclesCard({ muscles, today }: MusclesCardProps) {
  const [selected, setSelected] = useState<MuscleGroup>('peito')
  const trained = new Set(
    toMuscleGroups(muscles.filter((m) => m.trained_on !== null).map((m) => m.group)),
  )
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <CardTitle>Músculos da semana</CardTitle>
        <p className="mt-1 text-[15px] text-muted">
          <strong className="font-semibold text-ink">
            {trained.size} de {MUSCLE_GROUPS.length} grupos
          </strong>{' '}
          treinados, em vermelho
        </p>
      </div>
      <BodyPair active={trained} outlined={selected} onSelect={setSelected} />
      <p aria-live="polite" className="text-base">
        <strong className="font-semibold">{MUSCLE_NAMES[selected]}:</strong>{' '}
        {describe(
          muscles.find((muscle) => muscle.group === selected),
          today,
        )}
      </p>
      <ChoiceChips
        label="Grupo muscular"
        value={selected}
        onChange={setSelected}
        options={MUSCLE_GROUPS.map((group) => ({
          value: group,
          label: MUSCLE_NAMES[group],
          before: (
            <span
              aria-hidden
              className={cn(
                'size-[11px] rounded-full border-2',
                trained.has(group) ? 'border-muscle bg-muscle' : 'border-outline',
              )}
            />
          ),
        }))}
      />
    </Card>
  )
}
