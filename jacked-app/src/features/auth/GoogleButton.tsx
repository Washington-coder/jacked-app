import { buttonStyle } from '@/components/ui/buttonStyle'
import { cn } from '@/lib/cn'

/**
 * Lugar reservado para o login com o Google. A API informa em /api/auth/providers quando ele
 * estiver pronto. Até lá, o botão aparece desligado.
 */
export function GoogleButton({ enabled }: { enabled: boolean }) {
  return (
    <button
      type="button"
      disabled={!enabled}
      className={cn(
        buttonStyle('secondary'),
        'disabled:border-line disabled:bg-transparent disabled:text-muted',
      )}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-5">
        <path
          fill="currentColor"
          d="M12.2 10.3v3.9h5.5c-.2 1.4-1.7 4.2-5.5 4.2a6.4 6.4 0 010-12.8c1.9 0 3.2.8 3.9 1.5l2.7-2.6A9.6 9.6 0 0012.2 2a10 10 0 100 20c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.3-.2-1.9z"
        />
      </svg>
      Continuar com o Google{!enabled && ' (em breve)'}
    </button>
  )
}
