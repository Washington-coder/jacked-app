import { z } from 'zod'

const email = z.email('Digite um email válido, como nome@exemplo.com')

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Digite sua senha'),
})

export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(8, 'Use pelo menos 8 caracteres')
    .max(128, 'Use no máximo 128 caracteres'),
})

export type Credentials = z.infer<typeof loginSchema>
