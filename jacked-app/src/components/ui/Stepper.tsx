import { Minus, Plus } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { parseDigits } from '@/lib/format'
import { RollingInput } from './RollingInput'

interface StepButtonProps {
  label: string
  direction: 'down' | 'up'
  onStep: () => void
  size?: 'md' | 'lg'
  disabled?: boolean
}

const HOLD_DELAY = 400
const HOLD_INTERVAL = 90

/** Um toque muda um passo. Segurar repete. */
export function StepButton({
  label,
  direction,
  onStep,
  size = 'lg',
  disabled = false,
}: StepButtonProps) {
  const step = useRef(onStep)
  const timer = useRef<number | undefined>(undefined)
  const repeated = useRef(false)

  useEffect(() => {
    step.current = onStep
  }, [onStep])

  const stop = () => window.clearTimeout(timer.current)
  useEffect(() => stop, [])

  const repeat = (delay: number) => {
    timer.current = window.setTimeout(() => {
      repeated.current = true
      step.current()
      repeat(HOLD_INTERVAL)
    }, delay)
  }

  const Icon = direction === 'up' ? Plus : Minus
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        // Ao soltar depois de segurar, o clique não conta como mais um passo.
        if (!repeated.current) onStep()
        repeated.current = false
      }}
      onPointerDown={() => {
        repeated.current = false
        repeat(HOLD_DELAY)
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        'flex flex-none touch-manipulation items-center justify-center rounded-xl bg-inner select-none',
        'transition duration-150 hover:bg-line active:scale-95 disabled:opacity-40',
        size === 'lg' ? 'size-15' : 'size-11',
      )}
    >
      <Icon aria-hidden className="size-6" strokeWidth={2.8} />
    </button>
  )
}

interface StepperProps {
  /** Completa os botões: "Diminuir carga", "Aumentar carga". */
  name: string
  onDown: () => void
  onUp: () => void
  /** O valor, em um RollingNumber ou NumberField, para girar a cada passo. */
  children: ReactNode
  disabled?: boolean
}

export function Stepper({ name, onDown, onUp, children, disabled }: StepperProps) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-card p-2.5">
      <StepButton label={`Diminuir ${name}`} direction="down" onStep={onDown} disabled={disabled} />
      <div className="flex min-w-0 flex-1 items-baseline justify-center gap-1.5">{children}</div>
      <StepButton label={`Aumentar ${name}`} direction="up" onStep={onUp} disabled={disabled} />
    </div>
  )
}

interface NumberFieldProps {
  id?: string
  label?: string
  value: number
  onChange: (value: number) => void
  /** Casas da largura do campo. */
  digits: number
  unit: string
  /** Cor do número, como text-weight. */
  className?: string
  unitClassName?: string
}

/** Número grande que também aceita digitação, para usar dentro do Stepper. */
export function NumberField({
  id,
  label,
  value,
  onChange,
  digits,
  unit,
  className,
  unitClassName,
}: NumberFieldProps) {
  return (
    <>
      <RollingInput
        id={id}
        aria-label={label}
        inputMode="numeric"
        text={value ? String(value) : ''}
        value={value}
        onTextChange={(text) => onChange(parseDigits(text))}
        style={{ width: `${digits * 0.5 + 0.05}em` }}
        className={cn('display text-[46px] leading-none', className)}
      />
      <span className={cn('text-[17px] text-muted', unitClassName)}>{unit}</span>
    </>
  )
}
