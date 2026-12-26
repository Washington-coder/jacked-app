import { useMealDraft } from './mealDraft'
import { useOnboardingDraft } from './onboardingDraft'

/** Apaga o que ficou pela metade, para a próxima conta neste aparelho não ver. */
export function resetDrafts() {
  useOnboardingDraft.getState().reset()
  useMealDraft.getState().reset()
}
