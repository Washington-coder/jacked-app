import { Check } from 'lucide-react'
import { useState } from 'react'
import { useCatalog, useLogCardio, useUndoCardio } from '@/api/queries'
import type { CardioDay } from '@/api/types'
import { CardioIcon } from '@/components/CardioIcon'
import { Button } from '@/components/ui/Button'
import { Card, CardTitle } from '@/components/ui/Card'
import { RollingNumber } from '@/components/ui/RollingNumber'
import { StepButton } from '@/components/ui/Stepper'
import { cn } from '@/lib/cn'
import { clamp } from '@/lib/format'

export function CardioCard({ cardio }: { cardio: CardioDay }) {
  const { cardios } = useCatalog()
  const log = useLogCardio()
  const undo = useUndoCardio()
  const [minutes, setMinutes] = useState(cardio.minutes)
  const name = cardios.get(cardio.slug) ?? ''
  const shown = cardio.done ? cardio.minutes : minutes
  const change = (delta: number) => setMinutes((value) => clamp(value + delta, 5, 180))

  return (
    <Card>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <CardTitle>Cardio</CardTitle>
        <span className="text-sm text-muted">depois da musculação</span>
      </div>
      <div className="flex items-center gap-3.5">
        <span
          className={cn(
            'flex size-12 flex-none items-center justify-center rounded-full border-2 transition-colors duration-300',
            cardio.done ? 'border-good bg-good text-bg' : 'border-outline text-link',
          )}
        >
          <CardioIcon slug={cardio.slug} className="size-7" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[17px] leading-tight font-semibold">{name}</p>
          <p className="mt-0.5 text-sm text-muted">
            {cardio.done ? 'Feito hoje' : 'Escolhido por você'}
          </p>
        </div>
        <div className="flex flex-none items-center gap-1.5">
          {!cardio.done && (
            <StepButton
              size="md"
              label="Diminuir tempo"
              direction="down"
              onStep={() => change(-5)}
            />
          )}
          <p aria-live="polite" className="min-w-16 text-center">
            <RollingNumber value={shown} className="display text-[30px] leading-none" />{' '}
            <span className="text-[15px]">min</span>
          </p>
          {!cardio.done && (
            <StepButton size="md" label="Aumentar tempo" direction="up" onStep={() => change(5)} />
          )}
        </div>
      </div>
      {cardio.done ? (
        <Button
          variant="secondary"
          className="mt-4 min-h-12.5 text-[17px]"
          loading={undo.isPending}
          onClick={() => undo.mutate({})}
        >
          Desfazer
        </Button>
      ) : (
        <Button
          variant="secondary"
          className="mt-4 min-h-12.5 text-[17px]"
          loading={log.isPending}
          onClick={() => log.mutate({ body: { cardio: cardio.slug, minutes } })}
        >
          <Check aria-hidden className="size-5" strokeWidth={2.6} />
          Marcar cardio como feito
        </Button>
      )}
    </Card>
  )
}
