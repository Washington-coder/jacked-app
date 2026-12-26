const DEFAULT_MESSAGES: Record<number, string> = {
  0: 'Sem conexão com o servidor. Confira sua internet e tente de novo.',
  422: 'Confira os dados e tente de novo.',
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, detail?: string, options?: ErrorOptions) {
    super(detail ?? DEFAULT_MESSAGES[status] ?? 'Algo deu errado. Tente de novo.', options)
    this.name = 'ApiError'
    this.status = status
  }
}

/** Usa a mensagem da API quando ela é um texto para a pessoa ler. */
export async function toApiError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null)
  const detail =
    typeof body === 'object' && body !== null && 'detail' in body ? body.detail : undefined
  return new ApiError(response.status, typeof detail === 'string' ? detail : undefined)
}

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : new ApiError(-1).message
