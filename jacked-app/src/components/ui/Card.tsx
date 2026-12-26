import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

interface CardProps extends ComponentProps<'section'> {
  /** `brand` é o quadro azul de destaque. */
  tone?: 'default' | 'brand'
}

export function Card({ tone = 'default', className, ...props }: CardProps) {
  return (
    <section
      className={cn(
        'min-w-0 rounded-2xl p-5',
        tone === 'brand' ? 'bg-brand text-white' : 'bg-card',
        className,
      )}
      {...props}
    />
  )
}

export function CardTitle({ className, ...props }: ComponentProps<'h2'>) {
  return <h2 className={cn('text-[17px] font-semibold', className)} {...props} />
}
