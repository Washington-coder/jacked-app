import { cn } from '@/lib/cn'
import { toMuscleGroups } from '@/lib/muscles'
import { BODY_PARTS, type BodySide } from './bodyParts'

const LEGS = new Set(['quadriceps', 'posterior', 'gluteos', 'panturrilhas'])

const VIEW_BOX = {
  full: { front: '0 90 724 1320', back: '724 90 724 1320' },
  legs: { front: '130 640 464 760', back: '854 640 464 760' },
}

interface WorkoutFigureProps {
  groups: string[]
  className?: string
}

/** Enfeite dos quadros azuis: os músculos do treino em branco. Treino de pernas mostra só elas. */
export function WorkoutFigure({ groups, className }: WorkoutFigureProps) {
  const active = new Set(toMuscleGroups(groups))
  const onlyLegs = active.size > 0 && [...active].every((group) => LEGS.has(group))
  const boxes = onlyLegs ? VIEW_BOX.legs : VIEW_BOX.full
  return (
    <div aria-hidden className="flex flex-none gap-0.5">
      {(['front', 'back'] satisfies BodySide[]).map((side) => (
        <svg key={side} viewBox={boxes[side]} className={cn('block h-[166px] w-auto', className)}>
          {BODY_PARTS[side]
            .filter((part) => !(onlyLegs && part.upper))
            .map(({ id, group, d }) => (
              <path
                key={id}
                d={d}
                className={group && active.has(group) ? 'fill-white' : 'fill-brand-soft'}
              />
            ))}
        </svg>
      ))}
    </div>
  )
}
