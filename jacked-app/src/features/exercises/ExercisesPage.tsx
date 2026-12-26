import { useState } from 'react'
import { useCatalog } from '@/api/queries'
import type { Catalog, Exercise } from '@/api/types'
import { ExerciseMedia } from '@/components/ExerciseMedia'
import { QueryState } from '@/components/QueryState'
import { ChoiceChips } from '@/components/ui/ChoiceChips'
import { BackHeader, Page, PageBody } from '@/components/ui/Page'
import { cn } from '@/lib/cn'
import { MUSCLE_GROUPS, MUSCLE_NAMES, muscleText, type MuscleGroup } from '@/lib/muscles'

function Library({ exercises }: { exercises: Catalog['exercises'] }) {
  const [group, setGroup] = useState<MuscleGroup>('peito')
  const [slug, setSlug] = useState<string | null>(null)
  // Os que têm animação aparecem primeiro.
  const visible = exercises
    .filter((exercise) => exercise.group === group)
    .sort((a, b) => Number(b.has_gif) - Number(a.has_gif))
  const selected = visible.find((exercise) => exercise.slug === slug) ?? visible[0]

  const open = (exercise: Exercise) => {
    setSlug(exercise.slug)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      {selected && (
        <section className="overflow-hidden rounded-2xl bg-card px-2 pt-2 pb-4">
          <ExerciseMedia exercise={selected} className="rounded-xl" />
          <div aria-live="polite" className="px-2 pt-3.5">
            <h2 className="display text-[30px] leading-none">{selected.name}</h2>
            <p className="mt-1.5 text-base font-semibold text-link">
              {muscleText(selected.groups)}
            </p>
            {selected.has_gif && (
              <p className="mt-2 min-h-11 text-base leading-snug">{selected.tip}</p>
            )}
          </div>
        </section>
      )}
      <ChoiceChips
        scroll
        label="Grupo muscular"
        className="-mx-4 px-4 py-1"
        value={group}
        onChange={setGroup}
        options={MUSCLE_GROUPS.map((value) => ({ value, label: MUSCLE_NAMES[value] }))}
      />
      <ul className="grid grid-cols-2 gap-2.5">
        {visible.map((exercise) => (
          <li key={exercise.slug}>
            <button
              type="button"
              aria-pressed={exercise === selected}
              onClick={() => open(exercise)}
              className={cn(
                'h-full w-full rounded-[14px] border-2 bg-card px-1.5 pt-1.5 pb-3 text-left transition-colors',
                exercise === selected ? 'border-accent' : 'border-card hover:border-line',
              )}
            >
              <ExerciseMedia thumbnail exercise={exercise} className="rounded-[9px]" />
              <span className="block px-1.5 pt-2.5 text-base leading-tight font-semibold">
                {exercise.name}
              </span>
              <span className="block px-1.5 pt-1 text-sm text-muted">
                {muscleText(exercise.groups)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

export function ExercisesPage() {
  const catalog = useCatalog()
  return (
    <Page title="Exercícios">
      <BackHeader to="/" label="Voltar para o início" title="Exercícios" />
      <QueryState query={catalog}>
        {(data) => (
          <PageBody>
            <Library exercises={data.exercises} />
          </PageBody>
        )}
      </QueryState>
    </Page>
  )
}
