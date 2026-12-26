import { motion } from 'motion/react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { BottomNav } from '@/components/BottomNav'

/** Raiz de todas as rotas: cada tela entra com uma transição curta. */
export function RootLayout() {
  const { pathname } = useLocation()
  // O onboarding tem a própria transição, para a frente e para trás.
  const key = pathname.startsWith('/boas-vindas') ? '/boas-vindas' : pathname
  return (
    <>
      <motion.div
        key={key}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <Outlet />
      </motion.div>
      <ScrollRestoration />
    </>
  )
}

/** Telas principais, com a barra de navegação embaixo. */
export function TabsLayout() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col pb-3">
      <Outlet />
      <BottomNav />
    </div>
  )
}
