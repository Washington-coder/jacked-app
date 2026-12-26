import { CircleUserRound } from 'lucide-react'
import { useState } from 'react'
import { useDashboard } from '@/api/queries'
import type { Dashboard } from '@/api/types'
import { QueryState } from '@/components/QueryState'
import { StreakPanel } from '@/components/StreakPanel'
import { Card } from '@/components/ui/Card'
import { Page, PageBody } from '@/components/ui/Page'
import { WeekDots } from '@/components/WeekDots'
import { weekdayDate } from '@/lib/dates'
import { capitalize } from '@/lib/format'
import { CommitmentCard } from './CommitmentCard'
import { MusclesCard } from './MusclesCard'
import { NextWorkoutCard } from './NextWorkoutCard'
import { ProfileSheet } from './ProfileSheet'

function Header({ name, today }: Pick<Dashboard, 'name' | 'today'>) {
  const [open, setOpen] = useState(false)
  return (
    <header className="flex items-start justify-between gap-3 px-1 pb-1">
      <div className="min-w-0">
        <h1 className="truncate display text-[34px] leading-[1.05]">Bora, {name}</h1>
        <p className="mt-0.5 text-[15px] text-muted">{capitalize(weekdayDate(today))}</p>
      </div>
      <button
        type="button"
        aria-label="Abrir meu perfil"
        onClick={() => setOpen(true)}
        className="flex size-11 flex-none items-center justify-center rounded-full bg-card text-link transition-colors hover:bg-inner"
      >
        <CircleUserRound aria-hidden className="size-6" />
      </button>
      <ProfileSheet open={open} onOpenChange={setOpen} />
    </header>
  )
}

export function DashboardPage() {
  const dashboard = useDashboard()
  return (
    <Page title="Início" className="min-h-0 flex-1">
      <QueryState query={dashboard}>
        {(data) => (
          <PageBody className="pt-6">
            <Header name={data.name} today={data.today} />
            <NextWorkoutCard dashboard={data} />
            <Card className="flex flex-col gap-4">
              <StreakPanel streak={data.streak} praise={`Parabéns, ${data.name}!`} />
              <WeekDots
                days={data.week}
                labels={{ done: 'treino feito', missed: 'faltou ao treino' }}
              />
            </Card>
            <MusclesCard muscles={data.muscles} today={data.today} />
            <CommitmentCard commitment={data.commitment} />
          </PageBody>
        )}
      </QueryState>
    </Page>
  )
}
