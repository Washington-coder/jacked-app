import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const API_URL = process.env.API_URL ?? 'http://localhost:8000'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Com o proxy, o navegador vê um endereço só e o cookie da sessão funciona sem CORS.
  server: { proxy: { '/api': API_URL } },
  preview: { proxy: { '/api': API_URL } },
  build: {
    rolldownOptions: {
      output: {
        // As bibliotecas mudam pouco: em arquivos separados, o navegador reaproveita o cache.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules\/(react|react-dom|react-router|scheduler)\// },
            {
              name: 'motion',
              test: /node_modules\/(motion|motion-dom|motion-utils|framer-motion)\//,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
})
