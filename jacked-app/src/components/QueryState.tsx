import { RotateCw } from 'lucide-react'
import type { ReactNode } from 'react'
import { errorMessage } from '@/api/errors'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

export function LoadingScreen() {
  return (
    <div role="status" className="flex flex-1 flex-col gap-3.5 p-4">
      <span className="sr-only">Carregando</span>
      {['h-12 w-2/3', 'h-72', 'h-56', 'h-40'].map((size) => (
        <div key={size} className={`${size} animate-pulse rounded-2xl bg-card`} />
      ))}
    </div>
  )
}

export function ErrorScreen({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div className="flex flex-1 flex-col justify-center p-4">
      <Card className="flex flex-col gap-4 text-center">
        <p role="alert" className="text-lg leading-snug font-medium">
          {errorMessage(error)}
        </p>
        <Button variant="secondary" onClick={onRetry}>
          <RotateCw aria-hidden className="size-5" />
          Tentar de novo
        </Button>
      </Card>
    </div>
  )
}

interface QueryStateProps<T> {
  query: { data: T | undefined; error: unknown; refetch: () => Promise<unknown> }
  children: (data: T) => ReactNode
}

/** Mostra carregando, erro ou o conteúdo. Com dados guardados, um erro novo não apaga a tela. */
export function QueryState<T>({ query, children }: QueryStateProps<T>) {
  if (query.data !== undefined) return children(query.data)
  if (query.error) return <ErrorScreen error={query.error} onRetry={() => void query.refetch()} />
  return <LoadingScreen />
}
