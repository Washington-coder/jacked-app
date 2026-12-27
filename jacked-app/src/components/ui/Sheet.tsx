import { X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  children: ReactNode
}

/** Painel que sobe do pé da tela. O Radix cuida do foco, do Esc e do leitor de tela. */
export function Sheet({ open, onOpenChange, title, description, children }: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-40 bg-bg/80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              {...(description ? {} : { 'aria-describedby': undefined })}
            >
              <motion.div
                className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92dvh] w-full max-w-[560px] overflow-y-auto rounded-t-3xl bg-card p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              >
                <div className="flex items-start justify-between gap-3">
                  <Dialog.Title className="display text-[30px] leading-tight">{title}</Dialog.Title>
                  <Dialog.Close
                    aria-label="Fechar"
                    className="-mt-1 -mr-1 flex size-11 flex-none items-center justify-center rounded-lg text-muted hover:text-ink"
                  >
                    <X aria-hidden className="size-6" />
                  </Dialog.Close>
                </div>
                {description && (
                  <Dialog.Description className="mt-1 text-base leading-snug text-muted">
                    {description}
                  </Dialog.Description>
                )}
                <div className="mt-5 flex flex-col gap-3.5">{children}</div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
