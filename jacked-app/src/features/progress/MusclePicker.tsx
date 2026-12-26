import { BodyPair } from '@/components/body/BodyPair'
import { Card, CardTitle } from '@/components/ui/Card'
import { ChoiceChips } from '@/components/ui/ChoiceChips'
import { MUSCLE_GROUPS, MUSCLE_NAMES, type MuscleGroup } from '@/lib/muscles'

interface MusclePickerProps {
  value: MuscleGroup
  onChange: (group: MuscleGroup) => void
}

export function MusclePicker({ value, onChange }: MusclePickerProps) {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <CardTitle>Toque em um músculo</CardTitle>
        <span aria-live="polite" className="flex items-center gap-2 text-base font-semibold">
          <span aria-hidden className="size-[11px] rounded-full bg-muscle" />
          {MUSCLE_NAMES[value]}
        </span>
      </div>
      <BodyPair active={new Set([value])} onSelect={onChange} />
      <ChoiceChips
        scroll
        label="Grupo muscular"
        className="-mx-5 px-5 py-1"
        value={value}
        onChange={onChange}
        options={MUSCLE_GROUPS.map((group) => ({ value: group, label: MUSCLE_NAMES[group] }))}
      />
    </Card>
  )
}
