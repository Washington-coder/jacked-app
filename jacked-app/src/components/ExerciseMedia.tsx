import { Dumbbell } from 'lucide-react'
import type { Exercise } from '@/api/types'
import { cn } from '@/lib/cn'

interface ExerciseMediaProps {
  exercise: Exercise | undefined
  /** Miniatura sem texto, para listas. */
  thumbnail?: boolean
  className?: string
}

/** GIF de execução. Sem GIF, mostra um haltere e, no tamanho grande, a dica por escrito. */
export function ExerciseMedia({ exercise, thumbnail = false, className }: ExerciseMediaProps) {
  const frame = cn('aspect-[350/220] w-full overflow-hidden rounded-[14px] bg-bg', className)
  if (exercise?.has_gif) {
    return (
      <div className={frame}>
        <img
          key={exercise.slug}
          src={`/exercises/${exercise.slug}.gif`}
          alt={thumbnail ? '' : `Animação de como fazer: ${exercise.name}`}
          width={350}
          height={220}
          loading={thumbnail ? 'lazy' : 'eager'}
          className="size-full object-cover"
        />
      </div>
    )
  }
  return (
    <div
      className={cn(
        frame,
        'flex flex-col items-center justify-center gap-3 px-6 text-center text-outline',
      )}
    >
      <Dumbbell aria-hidden className={thumbnail ? 'size-7' : 'size-12'} />
      {!thumbnail && exercise && (
        <p className="text-lg leading-snug font-medium text-ink">{exercise.tip}</p>
      )}
    </div>
  )
}
