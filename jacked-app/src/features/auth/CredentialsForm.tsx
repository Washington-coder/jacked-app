import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { errorMessage } from '@/api/errors'
import type { Session } from '@/api/types'
import { openSession } from '@/auth/session'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/TextField'
import { PasswordField } from './PasswordField'
import type { Credentials, loginSchema, registerSchema } from './schemas'

interface CredentialsFormProps {
  schema: typeof loginSchema | typeof registerSchema
  submitLabel: string
  passwordHint?: string
  /** Ajuda o gerenciador de senhas a sugerir ou guardar a senha certa. */
  passwordAutoComplete: 'current-password' | 'new-password'
  onSubmit: (credentials: Credentials) => Promise<Session>
}

/** Formulário de email e senha. Ao abrir a sessão, as rotas levam a pessoa para dentro do app. */
export function CredentialsForm({
  schema,
  submitLabel,
  passwordHint,
  passwordAutoComplete,
  onSubmit,
}: CredentialsFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Credentials>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  })

  const submit = handleSubmit(async (credentials) => {
    try {
      openSession(await onSubmit(credentials))
    } catch (error) {
      setError('root', { message: errorMessage(error) })
    }
  })

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <TextField
        label="Email"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        placeholder="nome@exemplo.com"
        error={errors.email?.message}
        {...register('email', { setValueAs: (value: string) => value.trim() })}
      />
      <PasswordField
        label="Senha"
        autoComplete={passwordAutoComplete}
        hint={passwordHint}
        error={errors.password?.message}
        {...register('password')}
      />
      {errors.root && (
        <p role="alert" className="rounded-xl bg-bad-surface px-4 py-3 text-base font-medium">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" loading={isSubmitting} className="mt-1">
        {submitLabel}
      </Button>
    </form>
  )
}
