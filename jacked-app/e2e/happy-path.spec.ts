import { expect, test, type Page } from '@playwright/test'

const PASSWORD = 'senha-forte-1'

async function signUp(page: Page, email: string) {
  await page.goto('/')
  await expect(page).toHaveURL('/entrar')
  await page.getByRole('link', { name: 'Criar conta' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('textbox', { name: 'Senha' }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Criar conta' }).click()
}

async function completeOnboarding(page: Page) {
  const next = page.getByRole('button', { name: 'Próximo' })

  await expect(next).toBeDisabled()
  await page.getByRole('button', { name: /Ganhar massa/ }).click()
  await next.click()

  await page.getByLabel('Nome').fill('Rafa')
  await page.getByRole('button', { name: 'Aumentar idade' }).click()
  await page.getByRole('button', { name: 'Prefiro não dizer' }).click()
  await next.click()

  // Todos os dias, para sempre haver treino hoje.
  for (const day of ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo']) {
    await page.getByRole('button', { name: day }).click()
  }
  await expect(page.getByText('7 vezes por semana')).toBeVisible()
  await next.click()

  await page.getByRole('button', { name: /^Crucifixo/ }).click()
  await page.getByLabel('Pesquisar exercício').fill('biceps rosca')
  await page.getByRole('button', { name: /Rosca martelo/ }).click()
  await expect(page.getByText('2 exercícios escolhidos no total')).toBeVisible()
  await next.click()

  await page.getByRole('button', { name: 'Bicicleta' }).click()
  await next.click()

  await expect(page.getByRole('heading', { name: 'Tudo pronto, Rafa' })).toBeVisible()
  await expect(page.getByText('26 anos')).toBeVisible()
  await page.getByRole('button', { name: 'Começar a treinar' }).click()
  await expect(page.getByRole('heading', { name: 'Bora, Rafa' })).toBeVisible()
}

async function trainEverything(page: Page) {
  await page.getByRole('link', { name: 'Começar treino' }).click()
  await page.getByRole('button', { name: 'Começar treino' }).click()

  const finish = page.getByRole('button', { name: 'Finalizar treino' })
  const saveSet = page.getByRole('button', { name: /^Concluir série/ })
  const nextExercise = page.getByRole('button', { name: /^Próximo:/ })
  await expect(saveSet).toBeVisible()
  await page.getByRole('button', { name: 'Aumentar carga' }).click()

  for (let step = 0; step < 60 && !(await finish.isVisible()); step += 1) {
    const button = saveSet.or(nextExercise)
    const label = await button.innerText()
    await button.click()
    await expect(button.or(finish)).not.toHaveText(label)
  }
  await expect(page.getByRole('timer')).toContainText('Descanso')
  await finish.click()
}

test('da conta nova ao treino, à dieta e à evolução', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))

  await signUp(page, `rafa-${Date.now()}@example.com`)
  await completeOnboarding(page)

  await test.step('treino do dia', async () => {
    await trainEverything(page)
    await expect(page.getByRole('heading', { name: 'Treino concluído' })).toBeVisible()
    await expect(page.getByText('Parabéns!')).toBeVisible()
    await expect(page.getByText('Este é o seu recorde.')).toBeVisible()
    await page.getByRole('link', { name: 'Voltar para o início' }).click()
    await expect(page.getByRole('img', { name: /treino feito/ })).toBeVisible()
  })

  await test.step('cardio', async () => {
    await page.getByRole('link', { name: 'Treinos' }).click()
    await page.getByRole('button', { name: 'Marcar cardio como feito' }).click()
    await expect(page.getByText('Feito hoje')).toBeVisible()
  })

  await test.step('comida pela descrição', async () => {
    await page.getByRole('link', { name: 'Dieta' }).click()
    await page.getByRole('link', { name: 'Adicionar comida' }).click()
    await page.getByLabel('Descrição').fill('Arroz, feijão, frango grelhado e tomate')
    await page.getByLabel('Peso do prato').fill('450')
    await page.getByRole('button', { name: /Calcular calorias/ }).click()
    await expect(page.getByText('kcal em 450 g')).toBeVisible()
    await page.getByRole('button', { name: 'Aumentar Arroz branco' }).click()
    await expect(page.getByText('kcal em 460 g')).toBeVisible()
    await page.getByRole('button', { name: /^Salvar no/ }).click()
    await expect(page.getByRole('img', { name: /^547 de/ })).toBeVisible()
  })

  await test.step('comida item por item', async () => {
    await page.getByRole('link', { name: 'Adicionar comida' }).click()
    await page.getByRole('button', { name: 'Item por item' }).click()
    await page.getByLabel('Comida 1', { exact: true }).fill('banana')
    await expect(page.getByLabel('Calorias da comida 1')).toHaveText('98')
    await page.getByRole('button', { name: 'Salvar comida' }).click()
    await expect(page.getByRole('img', { name: /^645 de/ })).toBeVisible()
    await page.getByRole('link', { name: 'Ver histórico' }).click()
    await expect(page.getByText('Dia em andamento')).toBeVisible()
  })

  await test.step('evolução e peso corporal', async () => {
    await page.goto('/evolucao')
    await page.getByRole('button', { name: 'Registrar peso de hoje' }).click()
    await page.getByLabel('Peso em quilos').fill('72,5')
    await page.getByRole('button', { name: 'Salvar peso' }).click()
    await expect(page.getByText('72,5').first()).toBeVisible()
  })

  await test.step('sair e entrar de novo', async () => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Abrir meu perfil' }).click()
    await page.getByRole('button', { name: 'Sair da conta' }).click()
    await expect(page).toHaveURL('/entrar')
    await page.goto('/evolucao')
    await expect(page).toHaveURL('/entrar')
  })

  expect(problems).toEqual([])
})

test('login com senha errada mostra o motivo e depois funciona', async ({ page }) => {
  const email = `duda-${Date.now()}@example.com`
  await signUp(page, email)
  await expect(page).toHaveURL('/boas-vindas/objetivo')
  await page.context().clearCookies()

  await page.goto('/entrar')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('textbox', { name: 'Senha' }).fill('errada-123')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('alert')).toHaveText('Email ou senha incorretos')

  await page.getByRole('textbox', { name: 'Senha' }).fill(PASSWORD)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page).toHaveURL('/boas-vindas/objetivo')

  // O cookie mantém a pessoa dentro do app depois de recarregar.
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Qual é o seu objetivo?' })).toBeVisible()
})
