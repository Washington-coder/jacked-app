import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface Option<T extends string> {
  value: T
  label: string
  /** Ponto antes do nome ou contador depois dele. */
  before?: ReactNode
  after?: ReactNode
}

interface ChoiceChipsProps<T extends string> {
  label: string
  options: Option<T>[]
  value: T | null
  onChange: (value: T) => void
  /** Uma linha só, que rola para o lado. */
  scroll?: boolean
  className?: string
}

export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  scroll = false,
  className,
}: ChoiceChipsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('flex gap-2', scroll ? 'no-scrollbar overflow-x-auto' : 'flex-wrap', className)}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={(event) => {
              onChange(option.value)
              if (scroll) {
                event.currentTarget.scrollIntoView({
                  behavior: 'smooth',
                  inline: 'center',
                  block: 'nearest',
                })
              }
            }}
            className={cn(
              'flex min-h-11 flex-none items-center gap-2 rounded-lg border-[1.5px] px-3.5 text-[15px] font-medium transition-colors',
              selected ? 'border-ink bg-ink text-bg' : 'border-line text-ink hover:border-outline',
            )}
          >
            {option.before}
            {option.label}
            {option.after}
          </button>
        )
      })}
    </div>
  )
}
