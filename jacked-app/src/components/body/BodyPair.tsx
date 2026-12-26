import type { ComponentProps } from 'react'
import { joinList } from '@/lib/format'
import { MUSCLE_NAMES, type MuscleGroup } from '@/lib/muscles'
import { cn } from '@/lib/cn'
import { BodyFigure } from './BodyFigure'

type BodyPairProps = Omit<ComponentProps<typeof BodyFigure>, 'side' | 'label'>

const describe = (active: ReadonlySet<MuscleGroup>) =>
  active.size > 0
    ? `${joinList([...active].map((g) => MUSCLE_NAMES[g].toLowerCase()))} em vermelho`
    : 'nenhum músculo marcado'

/** Corpo de frente e de costas, lado a lado. */
export function BodyPair({ className, ...props }: BodyPairProps) {
  return (
    <div className={cn('flex justify-center gap-4', className)}>
      {(['front', 'back'] as const).map((side) => {
        const name = side === 'front' ? 'Frente' : 'Costas'
        return (
          <figure key={side} className="max-w-[170px] min-w-0 flex-1 text-center">
            <BodyFigure {...props} side={side} label={`${name}: ${describe(props.active)}`} />
            <figcaption className="mt-1.5 text-sm text-muted">{name}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}
