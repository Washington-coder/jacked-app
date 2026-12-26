import { useRouteError } from 'react-router'
import { ErrorScreen } from '@/components/QueryState'
import { ButtonLink } from '@/components/ui/Button'
import { Page } from '@/components/ui/Page'

export function NotFoundPage() {
  return (
    <Page title="Página não encontrada" className="justify-center gap-6 px-5 text-center">
      <h1 className="display text-[44px] leading-none">Esta página não existe</h1>
      <ButtonLink to="/">Ir para o início</ButtonLink>
    </Page>
  )
}

export function RouteErrorPage() {
  const error = useRouteError()
  return (
    <Page title="Erro">
      <ErrorScreen error={error} onRetry={() => window.location.reload()} />
    </Page>
  )
}
