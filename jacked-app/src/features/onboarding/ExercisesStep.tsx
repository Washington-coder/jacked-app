import { Check, ChevronRight, Search } from 'lucide-react'
import { useState } from 'react'
import { useCatalog } from '@/api/queries'
import type { Exercise } from '@/api/types'
import { ExerciseMedia } from '@/components/ExerciseMedia'
import { QueryState } from '@/components/QueryState'
import { Button } from '@/components/ui/Button'
import { ChoiceChips } from '@/components/ui/ChoiceChips'
import { cn } from '@/lib/cn'
import { normalize, plural } from '@/lib/format'
import { MUSCLE_GROUPS, MUSCLE_NAMES, muscleNames, type MuscleGroup } from '@/lib/muscles'
import { toggle, useOnboardingDraft } from '@/stores/onboardingDraft'
import { StepLayout } from './StepLayout'

function searchExercises(exercises: Exercise[], text: string) {
  const words = normalize(text).split(/\s+/)
  return exercises.filter((exercise) => {
    const target = normalize([exercise.name, ...muscleNames([exercise.group])].join(' '))
    return words.every((word) => target.includes(word))
  })
}

function ExerciseOption({
  exercise,
  selected,
  onToggle,
}: {
  exercise: Exercise
  selected: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className="flex min-h-[78px] w-full items-center gap-3.5 border-t-[1.5px] border-divider px-0.5 py-2 text-left"
    >
      <ExerciseMedia thumbnail exercise={exercise} className="w-[88px] flex-none rounded-[10px]" />
      <span className="min-w-0 flex-1">
        <span className="block text-[17px] leading-tight font-semibold">{exercise.name}</span>
        <span className="mt-0.5 block text-sm text-muted">{muscleNames([exercise.group])[0]}</span>
      </span>
      <span
        aria-hidden
        className={cn(
          'flex size-8 flex-none items-center justify-center rounded-full border-2 transition-colors duration-200',
          selected ? 'border-accent bg-brand' : 'border-outline',
        )}
      >
        {selected && <Check className="size-4 text-white" strokeWidth={3.4} />}
      </span>
    </button>
  )
}

export function ExercisesStep() {
  const catalog = useCatalog()
  const { favorites, update } = useOnboardingDraft()
  const [search, setSearch] = useState('')
  const [group, setGroup] = useState<MuscleGroup>('peito')

  const searching = search.trim() !== ''
  const nextGroup = MUSCLE_GROUPS[MUSCLE_GROUPS.indexOf(group) + 1]

  return (
    <StepLayout
      step="exercicios"
      title="De quais exercícios você mais gosta?"
      description="Vamos dar preferência a eles no seu plano."
    >
      <QueryState query={catalog}>
        {({ exercises }) => {
          const visible = searching
            ? searchExercises(exercises, search)
            : exercises.filter((exercise) => exercise.group === group)
          const chosen = visible.filter(({ slug }) => favorites.includes(slug)).length
          const countIn = (name: MuscleGroup) =>
            exercises.filter((e) => e.group === name && favorites.includes(e.slug)).length
          return (
            <>
              <div className="relative">
                <Search
                  aria-hidden
                  className="absolute top-4 left-4 size-6 text-muted"
                  strokeWidth={2.2}
                />
                <input
                  type="search"
                  aria-label="Pesquisar exercício"
                  placeholder="Pesquisar exercício"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="block h-14 w-full rounded-[14px] border-[1.5px] border-line bg-card pr-4 pl-13 text-lg font-medium placeholder:text-muted"
                />
              </div>
              <ChoiceChips
                scroll
                label="Grupo muscular"
                className="-mx-4 px-4 py-1"
                value={searching ? null : group}
                onChange={(value) => {
                  setGroup(value)
                  setSearch('')
                }}
                options={MUSCLE_GROUPS.map((value) => {
                  const count = countIn(value)
                  return {
                    value,
                    label: MUSCLE_NAMES[value],
                    after: count > 0 && (
                      <span className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-brand px-1.5 text-sm text-white">
                        {count}
                      </span>
                    ),
                  }
                })}
              />
              <section className="rounded-2xl bg-card px-3.5 pt-4 pb-1.5">
                <div className="flex items-baseline justify-between gap-3 px-0.5 pb-2">
                  <h2 className="display text-[26px] leading-none">
                    {searching ? 'Resultados' : MUSCLE_NAMES[group]}
                  </h2>
                  <span aria-live="polite" className="text-[15px] text-muted">
                    {searching
                      ? `${visible.length} ${plural(visible.length, 'exercício', 'exercícios')}`
                      : `${chosen} ${plural(chosen, 'escolhido', 'escolhidos')}`}
                  </span>
                </div>
                {visible.map((exercise) => (
                  <ExerciseOption
                    key={exercise.slug}
                    exercise={exercise}
                    selected={favorites.includes(exercise.slug)}
                    onToggle={() => update({ favorites: toggle(favorites, exercise.slug) })}
                  />
                ))}
                {visible.length === 0 && (
                  <p className="border-t-[1.5px] border-divider px-0.5 py-5 text-base leading-snug">
                    Nenhum exercício com esse nome. Tente outra palavra.
                  </p>
                )}
              </section>
              {!searching && nextGroup && (
                <Button variant="secondary" onClick={() => setGroup(nextGroup)}>
                  Ver {MUSCLE_NAMES[nextGroup].toLowerCase()}
                  <ChevronRight aria-hidden className="size-5" strokeWidth={2.4} />
                </Button>
              )}
              <p aria-live="polite" className="text-center text-base text-muted">
                {favorites.length === 0
                  ? 'Nenhum exercício escolhido ainda'
                  : `${favorites.length} ${plural(favorites.length, 'exercício escolhido', 'exercícios escolhidos')} no total`}
              </p>
            </>
          )
        }}
      </QueryState>
    </StepLayout>
  )
}
