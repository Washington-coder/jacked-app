import { Dumbbell, Flame, HeartPulse, type LucideIcon } from 'lucide-react'
import type { OnboardingInput } from '@/api/types'

type Goal = OnboardingInput['goal']
type Sex = OnboardingInput['sex']

export const GOALS: { value: Goal; name: string; description: string; icon: LucideIcon }[] = [
  {
    value: 'perder-peso',
    name: 'Perder peso',
    description: 'Gastar mais calorias e manter a força',
    icon: Flame,
  },
  {
    value: 'ganhar-massa',
    name: 'Ganhar massa',
    description: 'Aumentar as cargas e os músculos',
    icon: Dumbbell,
  },
  {
    value: 'cuidar-da-saude',
    name: 'Cuidar da saúde',
    description: 'Manter o corpo ativo, sem pressa',
    icon: HeartPulse,
  },
]

export const SEXES: { value: Sex; name: string }[] = [
  { value: 'masculino', name: 'Masculino' },
  { value: 'feminino', name: 'Feminino' },
  { value: 'nao-informado', name: 'Prefiro não dizer' },
]
