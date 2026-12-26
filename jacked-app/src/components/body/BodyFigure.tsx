import { cn } from '@/lib/cn'
import { MUSCLE_NAMES, type MuscleGroup } from '@/lib/muscles'
import { BODY_PARTS, type BodySide } from './bodyParts'

const VIEW_BOX: Record<BodySide, string> = {
  front: '0 90 724 1320',
  back: '724 90 724 1320',
}

interface BodyFigureProps {
  side: BodySide
  /** Grupos pintados de vermelho. */
  active: ReadonlySet<MuscleGroup>
  label: string
  /** Contorno claro em volta de um grupo. */
  outlined?: MuscleGroup
  onSelect?: (group: MuscleGroup) => void
  className?: string
}

export function BodyFigure({
  side,
  active,
  label,
  outlined,
  onSelect,
  className,
}: BodyFigureProps) {
  return (
    <svg
      viewBox={VIEW_BOX[side]}
      role="img"
      aria-label={label}
      className={cn('block h-auto w-full', className)}
    >
      {BODY_PARTS[side].map(({ id, group, d }) =>
        group ? (
          // Atalho para o toque. No teclado, os mesmos grupos estão nos botões abaixo do corpo.
          <path
            key={id}
            d={d}
            data-group={group}
            pointerEvents="all"
            strokeWidth={onSelect ? 16 : 7}
            strokeLinejoin="round"
            onClick={onSelect && (() => onSelect(group))}
            className={cn(
              'transition-[fill,stroke] duration-300 [paint-order:stroke]',
              active.has(group) ? 'fill-muscle' : 'fill-muscle-idle',
              outlined === group ? 'stroke-ink' : 'stroke-transparent',
              onSelect && 'cursor-pointer',
            )}
          >
            <title>{MUSCLE_NAMES[group]}</title>
          </path>
        ) : (
          <path key={id} d={d} className="fill-skin" />
        ),
      )}
    </svg>
  )
}
