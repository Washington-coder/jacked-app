import { useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { http } from '@/api/client'
import { resetDrafts } from '@/stores/resetDrafts'
import { closeSession } from './session'

export function useLogout() {
  const queryClient = useQueryClient()
  return useCallback(async () => {
    // Só sai depois que o servidor cancelar o cookie. Sem isso, recarregar a página entraria de novo.
    await http.POST('/api/auth/logout')
    closeSession()
    queryClient.clear()
    resetDrafts()
  }, [queryClient])
}
