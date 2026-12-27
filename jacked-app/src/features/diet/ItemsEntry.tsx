import { Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '@/api/client'
import type { DietToday } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { Card, CardTitle } from '@/components/ui/Card'
import { capitalize, formatNumber, normalize, parseDigits } from '@/lib/format'
import { newRow, useMealDraft, type FoodRow } from '@/stores/mealDraft'
import { CalorieLegend, CalorieRing } from './CalorieRing'
import { kcalOf, MAX_GRAMS, mealInText } from './meals'
import { useSaveDraft } from './useSaveDraft'

function useDebounced<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay)
    return () => window.clearTimeout(id)
  }, [value, delay])
  return debounced
}

interface FoodInputProps {
  row: FoodRow
  position: number
  /** Calorias em 100 g, ou null enquanto a comida não foi reconhecida. */
  density: number | null
  loading: boolean
  onChange: (change: Partial<FoodRow>) => void
  onRemove: (() => void) | null
}

function FoodInput({ row, position, density, loading, onChange, onRemove }: FoodInputProps) {
  return (
    <li className="flex min-h-15 items-center gap-2 border-b-[1.5px] border-divider">
      <input
        aria-label={`Comida ${position}`}
        value={row.name}
        maxLength={80}
        placeholder="Digite a comida"
        onChange={(event) => onChange({ name: event.target.value })}
        className="h-12 min-w-0 flex-1 rounded-lg bg-transparent text-[17px] font-medium placeholder:text-muted"
      />
      <span className="flex h-11 w-[74px] items-center gap-1 rounded-lg bg-inner px-2.5">
        <input
          aria-label={`Peso da comida ${position}, em gramas`}
          inputMode="numeric"
          value={row.grams || ''}
          onChange={(event) =>
            onChange({ grams: Math.min(parseDigits(event.target.value), MAX_GRAMS) })
          }
          className="w-full min-w-0 bg-transparent text-right text-[17px] font-semibold text-weight"
        />
        <span className="text-[15px] text-weight">g</span>
      </span>
      <span
        aria-label={`Calorias da comida ${position}`}
        className={`w-13 text-right display text-2xl ${loading ? 'animate-pulse text-muted' : 'text-kcal'}`}
      >
        {density === null ? '–' : formatNumber(kcalOf(row.grams, density))}
      </span>
      {onRemove && (
        <button
          type="button"
          aria-label={`Remover comida ${position}`}
          onClick={onRemove}
          className="-mr-2 flex h-11 w-8 items-center justify-center text-muted hover:text-bad"
        >
          <X aria-hidden className="size-4.5" />
        </button>
      )}
    </li>
  )
}

/** kcal em 100 g de cada comida digitada, buscadas juntas quando a pessoa para de digitar. */
function useDensities(rows: FoodRow[]) {
  const names = [...new Set(rows.map((row) => row.name.trim()).filter((name) => name.length > 1))]
  const settled = useDebounced(names.join('\n'), 500)
  const [known, setKnown] = useState<ReadonlyMap<string, number>>(new Map())
  const { mutate, isPending } = api.useMutation('post', '/api/meals/estimate/items')

  useEffect(() => {
    const missing = settled.split('\n').filter((name) => name && !known.has(normalize(name)))
    if (missing.length === 0) return
    mutate(
      { body: { items: missing.map((name) => ({ name, grams: 100 })) } },
      {
        onSuccess: ({ items }) =>
          setKnown(
            (current) =>
              new Map([
                ...current,
                ...missing.map(
                  (name, index) =>
                    [normalize(name), items[index]?.kcal_per_100g ?? 0] satisfies [string, number],
                ),
              ]),
          ),
      },
    )
  }, [settled, known, mutate])

  return {
    isPending,
    densityOf: (row: FoodRow) => known.get(normalize(row.name)) ?? null,
  }
}

export function ItemsEntry({ diet }: { diet: DietToday }) {
  const { rows, mealType, update } = useMealDraft()
  const { densityOf, isPending } = useDensities(rows)
  const saving = useSaveDraft()

  const filled = rows.filter((row) => row.name.trim().length > 1 && row.grams > 0)
  const ready = filled.length > 0 && filled.every((row) => densityOf(row) !== null)
  const kcal = filled.reduce((sum, row) => sum + kcalOf(row.grams, densityOf(row) ?? 0), 0)
  const day = { eaten: diet.today.kcal, meal: kcal, goal: diet.kcal_goal }

  const changeRow = (id: string, change: Partial<FoodRow>) =>
    update({ rows: rows.map((row) => (row.id === id ? { ...row, ...change } : row)) })

  const save = () =>
    saving.save(
      capitalize(filled.map((row) => row.name.trim().toLowerCase()).join(', ')).slice(0, 300),
      filled.map((row) => ({
        name: capitalize(row.name.trim()),
        grams: row.grams,
        kcal_per_100g: densityOf(row) ?? 0,
      })),
    )

  return (
    <>
      <Card className="px-4 pt-4 pb-2">
        <div aria-hidden className="flex gap-2 text-sm text-muted">
          <span className="flex-1">Comida</span>
          <span className="w-[74px]">Peso</span>
          <span className="w-13 text-right">kcal</span>
          {rows.length > 1 && <span className="w-6" />}
        </div>
        <ul>
          {rows.map((row, index) => (
            <FoodInput
              key={row.id}
              row={row}
              position={index + 1}
              density={densityOf(row)}
              loading={isPending && densityOf(row) === null && row.name.trim().length > 1}
              onChange={(change) => changeRow(row.id, change)}
              onRemove={
                rows.length > 1
                  ? () => update({ rows: rows.filter((other) => other.id !== row.id) })
                  : null
              }
            />
          ))}
        </ul>
        <Button
          variant="secondary"
          disabled={rows.length >= 30}
          onClick={() => update({ rows: [...rows, newRow()] })}
          className="mt-3.5 mb-1 min-h-13 text-[17px]"
        >
          <Plus aria-hidden className="size-5" strokeWidth={2.4} />
          Adicionar outra comida
        </Button>
      </Card>
      <p className="mx-1 text-[15px] leading-snug text-muted">
        {diet.ai_enabled
          ? 'A IA reconhece cada comida e calcula as calorias pelo peso.'
          : 'As calorias vêm de uma tabela de alimentos e mudam com o peso.'}
      </p>
      <Card tone="brand" className="mt-auto flex flex-col gap-4.5">
        <div className="flex items-center gap-5.5">
          <CalorieRing {...day} size="md" caption="kcal" />
          <div className="flex min-w-0 flex-col gap-3.5">
            <CardTitle>Total do {mealInText(mealType)}</CardTitle>
            <CalorieLegend {...day} className="flex-col gap-3" />
          </div>
        </div>
        <Button variant="inverted" disabled={!ready} loading={saving.isPending} onClick={save}>
          Salvar comida
        </Button>
      </Card>
    </>
  )
}
