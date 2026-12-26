import { useState } from 'react'
import { useProgress } from '@/api/queries'
import type { Period } from '@/api/types'
import { QueryState } from '@/components/QueryState'
import { Page, PageBody } from '@/components/ui/Page'
import { Segmented } from '@/components/ui/Segmented'
import type { MuscleGroup } from '@/lib/muscles'
import { cn } from '@/lib/cn'
import { BodyWeightCard } from './BodyWeightCard'
import { GroupProgress } from './GroupProgress'
import { MusclePicker } from './MusclePicker'
import { PERIODS } from './periods'

export function ProgressPage() {
  const [period, setPeriod] = useState<Period>('3m')
  const [group, setGroup] = useState<MuscleGroup>('peito')
  const progress = useProgress(period)
  return (
    <Page title="Evolução" className="min-h-0 flex-1">
      <header className="flex flex-col gap-3 px-4 pt-5">
        <h1 className="mx-1 display text-[38px] leading-[1.05]">Evolução</h1>
        <Segmented label="Período" options={PERIODS} value={period} onChange={setPeriod} />
      </header>
      <QueryState query={progress}>
        {(data) => (
          <PageBody
            className={cn('transition-opacity', progress.isPlaceholderData && 'opacity-60')}
          >
            <MusclePicker value={group} onChange={setGroup} />
            <GroupProgress key={`${group}-${data.period}`} group={group} progress={data} />
            <BodyWeightCard key={data.period} progress={data} />
          </PageBody>
        )}
      </QueryState>
    </Page>
  )
}
