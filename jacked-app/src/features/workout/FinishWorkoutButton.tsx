import { Flag } from 'lucide-react'
import { useState } from 'react'
import { useFinishWorkout, useRefreshWorkouts } from '@/api/queries'
import type { Workout } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { plural } from '@/lib/format'
import { useLeave } from '@/lib/useLeave'

/** Finaliza o treino. Se faltarem séries, pergunta antes. */
export function FinishWorkoutButton({ workout }: { workout: Workout }) {
  const leave = useLeave()
  const finish = useFinishWorkout()
  const refresh = useRefreshWorkouts()
  const [asking, setAsking] = useState(false)
  const missing = workout.total_sets - workout.done_sets

  const confirm = () => {
    if (workout.id === null) return
    finish.mutate(
      { params: { path: { workout_id: workout.id } } },
      { onSuccess: ({ id }) => leave(`/treino/${id}/concluido`, () => void refresh()) },
    )
  }

  return (
    <>
      <Button
        variant={missing > 0 ? 'secondary' : 'primary'}
        loading={finish.isPending}
        onClick={() => (missing > 0 ? setAsking(true) : confirm())}
      >
        <Flag aria-hidden className="size-5" />
        Finalizar treino
      </Button>
      <Sheet
        open={asking}
        onOpenChange={setAsking}
        title="Finalizar agora?"
        description={`${plural(missing, 'Falta', 'Faltam')} ${missing} ${plural(missing, 'série', 'séries')}. O que você já fez fica salvo e o dia conta como treinado.`}
      >
        <Button loading={finish.isPending} onClick={confirm}>
          Finalizar mesmo assim
        </Button>
        <Button variant="secondary" onClick={() => setAsking(false)}>
          Voltar ao treino
        </Button>
      </Sheet>
    </>
  )
}
