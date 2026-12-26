import { cn } from '@/lib/cn'

/** `inverted` é o botão branco sobre os quadros azuis. */
export type ButtonVariant = 'primary' | 'secondary' | 'inverted' | 'danger'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-soft',
  secondary: 'border-[1.5px] border-accent text-ink hover:bg-accent/10 [&_svg]:text-link',
  inverted: 'bg-white text-brand hover:bg-ink',
  danger: 'border-[1.5px] border-bad text-bad hover:bg-bad/10',
}

export const buttonStyle = (variant: ButtonVariant) =>
  cn(
    'flex min-h-14 w-full items-center justify-center gap-2.5 rounded-[10px] px-4 text-lg font-semibold',
    'transition duration-150 active:scale-[0.98]',
    'disabled:bg-inner disabled:text-muted disabled:active:scale-100',
    VARIANTS[variant],
  )
