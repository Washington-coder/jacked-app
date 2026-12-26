import type { ComponentProps, ReactNode } from 'react'
import { useId } from 'react'
import { cn } from '@/lib/cn'

interface TextFieldProps extends ComponentProps<'input'> {
  label: string
  error?: string
  hint?: string
  /** Botão dentro do campo, à direita. */
  action?: ReactNode
}

export function TextField({ label, error, hint, action, className, ...props }: TextFieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 ml-1 block text-base font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'block h-16 w-full rounded-2xl border-2 bg-card px-4.5 text-xl font-medium transition-colors placeholder:text-muted',
            error ? 'border-bad' : 'border-card focus:border-accent',
            action && 'pr-14',
            className,
          )}
          {...props}
        />
        {action}
      </div>
      {message && (
        <p
          id={messageId}
          role={error ? 'alert' : undefined}
          className={cn('mt-1.5 ml-1 text-[15px]', error ? 'text-bad' : 'text-muted')}
        >
          {message}
        </p>
      )}
    </div>
  )
}
