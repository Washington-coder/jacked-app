import { Link } from 'react-router'
import { api } from '@/api/client'
import { AuthLayout } from './AuthLayout'
import { CredentialsForm } from './CredentialsForm'
import { loginSchema } from './schemas'

export function LoginPage() {
  const login = api.useMutation('post', '/api/auth/login', { meta: { silent: true } })
  return (
    <AuthLayout
      title="Bora treinar"
      subtitle="Entre na sua conta para continuar."
      footer={
        <>
          Ainda não tem conta?{' '}
          <Link to="/cadastro" className="font-semibold text-link underline underline-offset-4">
            Criar conta
          </Link>
        </>
      }
    >
      <CredentialsForm
        schema={loginSchema}
        submitLabel="Entrar"
        passwordAutoComplete="current-password"
        onSubmit={(body) => login.mutateAsync({ body })}
      />
    </AuthLayout>
  )
}
