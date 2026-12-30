import { useState, type ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { RollingNumber } from './RollingNumber'

interface RollingInputProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'onChange' | 'onFocus' | 'onBlur'
> {
  /** O texto do campo. */
  text: string
  /** O número que o texto representa. Diz para que lado a roleta gira. */
  value: number
  onTextChange: (text: string) => void
}

/** Campo de número que gira com os botões de + e −. Durante a digitação, vira um campo comum. */
export function RollingInput({
  text,
  value,
  onTextChange,
  className,
  style,
  ...props
}: RollingInputProps) {
  // O último texto digitado. Se o atual for outro, quem mudou foi um botão.
  const [typed, setTyped] = useState<string | null>(null)
  const typing = typed === text
  return (
    <span className={cn('flex items-baseline tabular-nums', className)} style={style}>
      <input
        {...props}
        value={text}
        onFocus={() => setTyped(text)}
        onBlur={() => setTyped(null)}
        onChange={(event) => {
          setTyped(event.target.value)
          onTextChange(event.target.value)
        }}
        className={cn(
          'w-full flex-none bg-transparent text-right leading-[inherit] caret-ink',
          !typing && 'text-transparent',
        )}
      />
      {/* Fica por cima do campo, na mesma linha de base. */}
      <span
        aria-hidden
        className={cn(
          'pointer-events-none -ml-[100%] flex w-full flex-none justify-end',
          typing && 'invisible',
        )}
      >
        <RollingNumber value={value} format={() => text} />
      </span>
    </span>
  )
}
