import { useState } from 'react'
import { toast } from 'sonner'
import { useSaveKcalGoal } from '@/api/queries'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { NumberField, Stepper } from '@/components/ui/Stepper'
import { clamp } from '@/lib/format'

const MIN = 1000
const MAX = 6000
const STEP = 50

function GoalForm({ goal, onDone }: { goal: number; onDone: () => void }) {
  const [value, setValue] = useState(goal)
  const save = useSaveKcalGoal()
  const change = (delta: number) => setValue((current) => clamp(current + delta, MIN, MAX))
  return (
    <form
      className="flex flex-col gap-3.5"
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate(
          { body: { kcal_goal: value } },
          {
            onSuccess: () => {
              toast.success('Meta atualizada')
              onDone()
            },
          },
        )
      }}
    >
      <Stepper name="meta" onDown={() => change(-STEP)} onUp={() => change(STEP)}>
        <NumberField
          label="Meta de calorias por dia"
          digits={4}
          unit="kcal"
          className="text-kcal"
          value={value}
          onChange={(next) => setValue(Math.min(next, MAX))}
        />
      </Stepper>
      <Button type="submit" disabled={value < MIN} loading={save.isPending}>
        Salvar meta
      </Button>
    </form>
  )
}

interface KcalGoalSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  goal: number
}

export function KcalGoalSheet({ open, onOpenChange, goal }: KcalGoalSheetProps) {
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Meta do dia"
      description="Começamos com um valor aproximado para o seu objetivo. Ajuste se você já tem a sua meta."
    >
      <GoalForm goal={goal} onDone={() => onOpenChange(false)} />
    </Sheet>
  )
}
