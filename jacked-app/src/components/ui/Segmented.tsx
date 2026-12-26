import { motion } from 'motion/react'
import { useId } from 'react'
import { cn } from '@/lib/cn'

interface SegmentedProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** Troca entre poucas opções, com o fundo deslizando até a escolhida. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  const id = useId()
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-[10px] bg-card p-1">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative min-h-11 flex-auto rounded-[7px] px-1 text-[15px] font-semibold whitespace-nowrap transition-colors',
              selected ? 'text-white' : 'text-muted hover:text-ink',
            )}
          >
            {selected && (
              <motion.span
                layoutId={id}
                className="absolute inset-0 rounded-[7px] bg-line"
                transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
