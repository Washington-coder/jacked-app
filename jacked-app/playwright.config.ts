import { defineConfig, devices } from '@playwright/test'

const WEB = 'http://localhost:5199'
const API = 'http://localhost:8199'

/** Sobe a API com um banco novo e o site já compilado, em portas só dos testes. */
export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    ...devices['Pixel 7'],
    baseURL: WEB,
    locale: 'pt-BR',
    timezoneId: 'America/Manaus',
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: [
    {
      command:
        'rm -f e2e.db && uv run alembic upgrade head && uv run uvicorn app.main:app --port 8199',
      cwd: '../jacked-app-api',
      env: { DATABASE_URL: 'sqlite:///./e2e.db', ENV_FILE: '', OPENROUTER_API_KEY: '' },
      url: `${API}/api/health`,
    },
    {
      command: 'npm run build && npm run preview -- --port 5199 --strictPort',
      env: { API_URL: API },
      url: WEB,
    },
  ],
})
