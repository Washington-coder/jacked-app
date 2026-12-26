import { motion } from 'motion/react'
import { useEffect, useState, type ComponentType } from 'react'
import { Navigate, useParams } from 'react-router'
import { useSession } from '@/auth/session'
import { Page } from '@/components/ui/Page'
import { useOnboardingDraft } from '@/stores/onboardingDraft'
import { AboutStep } from './AboutStep'
import { CardioStep } from './CardioStep'
import { DaysStep } from './DaysStep'
import { ExercisesStep } from './ExercisesStep'
import { GoalStep } from './GoalStep'
import { allowedStep, stepPath, type StepSlug } from './steps'
import { SummaryStep } from './SummaryStep'

const SCREENS: Record<StepSlug, ComponentType> = {
  objetivo: GoalStep,
  'sobre-voce': AboutStep,
  dias: DaysStep,
  exercicios: ExercisesStep,
  cardio: CardioStep,
  resumo: SummaryStep,
}

const ORDER = Object.keys(SCREENS) as StepSlug[]

/** Quem já tem um plano começa a edição com as respostas atuais. */
function useCurrentAnswers() {
  const user = useSession((state) => state.user)
  const empty = useOnboardingDraft((draft) => draft.goal === null)
  useEffect(() => {
    if (empty && user?.profile) useOnboardingDraft.getState().loadFrom(user)
  }, [empty, user])
}

export function OnboardingPage() {
  const { step: requested } = useParams()
  const step = useOnboardingDraft((draft) => allowedStep(requested, draft))
  const [shown, setShown] = useState({ step, direction: 1 })
  useCurrentAnswers()

  if (shown.step !== step) {
    const forward = ORDER.indexOf(step) > ORDER.indexOf(shown.step)
    setShown({ step, direction: forward ? 1 : -1 })
  }

  if (requested !== step) return <Navigate to={stepPath(step)} replace />

  const Screen = SCREENS[step]
  return (
    <Page title="Seu plano" className="overflow-x-clip">
      <motion.div
        key={step}
        className="flex flex-1 flex-col"
        initial={{ opacity: 0, x: 40 * shown.direction }}
        animate={{ opacity: 1, x: 0, transitionEnd: { transform: 'none' } }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <Screen />
      </motion.div>
    </Page>
  )
}
