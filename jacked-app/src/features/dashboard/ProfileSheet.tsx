import { LibraryBig, LogOut, SlidersHorizontal } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { useSession } from '@/auth/session'
import { useLogout } from '@/auth/useLogout'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { useOnboardingDraft } from '@/stores/onboardingDraft'

interface ProfileSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProfileSheet({ open, onOpenChange }: ProfileSheetProps) {
  const user = useSession((state) => state.user)
  const loadAnswers = useOnboardingDraft((draft) => draft.loadFrom)
  const logout = useMutation({ mutationFn: useLogout() })
  if (!user) return null
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={user.name} description={user.email}>
      <ButtonLink variant="secondary" to="/boas-vindas" onClick={() => loadAnswers(user)}>
        <SlidersHorizontal aria-hidden className="size-5" />
        Mudar meu plano
      </ButtonLink>
      <ButtonLink variant="secondary" to="/exercicios">
        <LibraryBig aria-hidden className="size-5" />
        Ver todos os exercícios
      </ButtonLink>
      <Button variant="danger" loading={logout.isPending} onClick={() => logout.mutate()}>
        <LogOut aria-hidden className="size-5" />
        Sair da conta
      </Button>
    </Sheet>
  )
}
