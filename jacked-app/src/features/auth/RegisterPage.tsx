import { Link } from 'react-router'
import { api } from '@/api/client'
import { AuthLayout } from './AuthLayout'
import { CredentialsForm } from './CredentialsForm'
import { registerSchema } from './schemas'

export function RegisterPage() {
  const register = api.useMutation('post', '/api/auth/register', { meta: { silent: true } })
  return (
    <AuthLayout
      title="Crie sua conta"
      subtitle="Depois montamos seu plano em 5 passos."
      footer={
        <>
          Já tem conta?{' '}
          <Link to="/entrar" className="font-semibold text-link underline underline-offset-4">
            Entrar
          </Link>
        </>
      }
    >
      <CredentialsForm
        schema={registerSchema}
        submitLabel="Criar conta"
        passwordHint="Pelo menos 8 caracteres"
        passwordAutoComplete="new-password"
        onSubmit={(body) => register.mutateAsync({ body })}
      />
    </AuthLayout>
  )
}
