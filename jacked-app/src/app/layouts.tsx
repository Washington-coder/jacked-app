import { motion } from 'motion/react'
import { Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router'
import { BottomNav } from '@/components/BottomNav'

const ENTER = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transitionEnd: { transform: 'none' } },
  transition: { duration: 0.25, ease: 'easeOut' },
} as const

/** Raiz de todas as rotas: cada tela entra com uma transição curta. */
export function RootLayout() {
  const { pathname } = useLocation()
  const inTabs = useMatches().some(({ id }) => id === 'tabs')
  // O onboarding e as telas principais têm a própria transição.
  let key = pathname
  if (inTabs) key = 'tabs'
  else if (pathname.startsWith('/boas-vindas')) key = '/boas-vindas'
  return (
    <>
      <motion.div key={key} {...ENTER} initial={inTabs ? false : ENTER.initial}>
        <Outlet />
      </motion.div>
      <ScrollRestoration />
    </>
  )
}

/** Telas principais. Ao trocar de aba só o conteúdo muda: a barra de navegação fica parada. */
export function TabsLayout() {
  const { pathname } = useLocation()
  return (
    <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col pb-3">
      <motion.div key={pathname} {...ENTER} className="flex flex-1 flex-col">
        <Outlet />
      </motion.div>
      <BottomNav />
    </div>
  )
}
