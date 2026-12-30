import { useState } from 'react'
import { toast } from 'sonner'
import { useSaveBodyWeight } from '@/api/queries'
import { Button } from '@/components/ui/Button'
import { RollingInput } from '@/components/ui/RollingInput'
import { Sheet } from '@/components/ui/Sheet'
import { Stepper } from '@/components/ui/Stepper'
import { clamp } from '@/lib/format'

const MIN = 20
const MAX = 400

/** "82,4" ou "82.4" → 82.4 */
const parseWeight = (text: string) => Number(text.replace(',', '.'))
const toText = (value: number) => value.toFixed(1).replace('.', ',')

interface BodyWeightSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initial: number
  onSaved: () => void
}

export function BodyWeightSheet({ open, onOpenChange, initial, onSaved }: BodyWeightSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Peso de hoje">
      <WeightForm
        initial={initial}
        onDone={() => {
          onSaved()
          onOpenChange(false)
        }}
      />
    </Sheet>
  )
}

function WeightForm({ initial, onDone }: { initial: number; onDone: () => void }) {
  const [text, setText] = useState(toText(initial))
  const save = useSaveBodyWeight()
  const kg = parseWeight(text)
  const valid = kg >= MIN && kg <= MAX
  const change = (delta: number) =>
    setText((current) => toText(clamp((parseWeight(current) || initial) + delta, MIN, MAX)))

  return (
    <form
      className="flex flex-col gap-3.5"
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate(
          { body: { kg } },
          {
            onSuccess: () => {
              toast.success('Peso registrado')
              onDone()
            },
          },
        )
      }}
    >
      <div className="rounded-2xl bg-bg">
        <Stepper name="peso" onDown={() => change(-0.1)} onUp={() => change(0.1)}>
          <RollingInput
            aria-label="Peso em quilos"
            inputMode="decimal"
            text={text}
            value={kg || 0}
            onTextChange={(next) => setText(next.replace(/[^\d.,]/g, '').slice(0, 5))}
            className="w-28 display text-[52px] leading-none text-weight"
          />
          <span className="text-[17px] text-muted">kg</span>
        </Stepper>
      </div>
      <Button type="submit" disabled={!valid} loading={save.isPending}>
        Salvar peso
      </Button>
    </form>
  )
}
