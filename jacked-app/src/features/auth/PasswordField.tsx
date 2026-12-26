import { Eye, EyeOff } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { TextField } from '@/components/ui/TextField'

export function PasswordField(props: Omit<ComponentProps<typeof TextField>, 'type' | 'action'>) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye
  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      action={
        <button
          type="button"
          aria-label={visible ? 'Esconder senha' : 'Mostrar senha'}
          onClick={() => setVisible(!visible)}
          className="absolute inset-y-0 right-1.5 flex w-12 items-center justify-center rounded-xl text-muted hover:text-ink"
        >
          <Icon aria-hidden className="size-6" />
        </button>
      }
    />
  )
}
