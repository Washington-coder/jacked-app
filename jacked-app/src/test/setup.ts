import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion/react'
import { closeSession } from '@/auth/session'
import { resetDrafts } from '@/stores/resetDrafts'
import { server } from './server'

MotionGlobalConfig.skipAnimations = true

// O jsdom não calcula layout nem rolagem.
window.scrollTo = () => undefined
Element.prototype.scrollIntoView = () => undefined

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup()
  server.resetHandlers()
  closeSession()
  resetDrafts()
  sessionStorage.clear()
})
afterAll(() => server.close())

// O jsdom não tem IntersectionObserver, usado pelas animações que esperam a seção aparecer.
vi.stubGlobal(
  'IntersectionObserver',
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
)
