# JackedApp

App pessoal para acompanhar treino, cargas, peso corporal e dieta. O projeto tem duas partes:

| Pasta | O que é | Tecnologias |
| --- | --- | --- |
| [`jacked-app`](jacked-app) | O site, pensado primeiro para o celular | React 19, TypeScript, Vite, Tailwind, TanStack Query, React Router, Motion, Radix UI |
| [`jacked-app-api`](jacked-app-api) | A API e o banco de dados | Python, FastAPI, SQLAlchemy, Alembic, Pydantic |

## Como rodar

Você precisa do [uv](https://docs.astral.sh/uv/) e do Node 22.22 ou mais novo.

**1. API**, em um terminal:

```bash
cd jacked-app-api
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

Ela abre em http://localhost:8000 e a documentação fica em http://localhost:8000/api/docs.

**2. Site**, em outro terminal:

```bash
cd jacked-app
npm install
npm run dev
```

Abra http://localhost:5173, crie uma conta e monte seu plano.

### Conta de demonstração

Para ver os gráficos cheios sem esperar meses, crie uma conta com dois anos de treinos inventados:

```bash
cd jacked-app-api
uv run python -m app.seed_demo
```

Entre com `demo@example.com` e a senha `demo12345`. O comando não roda em produção.

## Configuração

A API funciona sem configurar nada. Para mudar algo, copie `jacked-app-api/.env.example` para `.env`.

| Variável | Para que serve |
| --- | --- |
| `ENVIRONMENT` | `development`, `test` ou `production`. Em produção o cookie só vai por HTTPS. |
| `DATABASE_URL` | O padrão é SQLite. Também funciona com PostgreSQL. |
| `JWT_SECRET` | Assina os tokens. É obrigatória em produção. |
| `OPENROUTER_API_KEY` | Liga a IA que estima as calorias, pelo [OpenRouter](https://openrouter.ai). Sem ela, vale uma tabela de alimentos local. |
| `OPENROUTER_MODELS` | Lista de modelos, tentados em ordem. O padrão usa só modelos gratuitos. |
| `DEFAULT_TIMEZONE` | Fuso usado quando o aparelho não informa o dele. |

### Limites dos modelos gratuitos

O OpenRouter aceita 20 chamadas por minuto e 50 por dia, somando todas as pessoas que usam a mesma chave. O limite diário sobe para 1000 depois de comprar 10 créditos. Quando a cota acaba ou nenhum modelo responde, o app usa a tabela local.

Os modelos gratuitos entram e saem do ar. Veja os atuais em https://openrouter.ai/models?q=free e prefira os que aceitam `structured_outputs`.

## Como o login funciona

- A senha é guardada com Argon2.
- O login devolve um token JWT que dura 15 minutos e fica só na memória da página.
- Um segundo token, em um cookie `httpOnly`, renova o primeiro. Ele troca a cada uso, e reutilizar um token antigo encerra a sessão.
- Todas as rotas da API pedem o token, menos cadastro, login, renovação e a verificação de saúde. No site, as telas também são protegidas.

### Para ligar o login com o Google

O caminho já está aberto:

1. A tabela `auth_identities` liga uma conta a um login externo.
2. `GET /api/auth/providers` diz quais formas de login existem. Hoje responde `google: false`, por isso o botão aparece desligado.
3. Falta criar no Google Cloud o `GOOGLE_CLIENT_ID`, uma rota que confira o token do Google e o clique do botão em `jacked-app/src/features/auth/GoogleButton.tsx`.

## Regras do app

- **Strikes:** treinos seguidos sem faltar. Dia de descanso não quebra a sequência.
- **Comprometimento:** média de dias de treino, corpo completo, dieta e cardio nas últimas 4 semanas.
- **Dieta:** o dia conta quando o total fica até 10% acima ou abaixo da meta.
- **Evolução de um grupo:** média do aumento de carga, em porcentagem, dos exercícios dele.

## Testes e qualidade

```bash
# jacked-app-api
uv run ruff check . && uv run ruff format --check . && uv run mypy
uv run pytest

# jacked-app
npm run typecheck && npm run lint && npm run format:check
npm test
npx playwright install chromium   # só na primeira vez
npm run e2e                       # sobe a API e o site e percorre o app inteiro
```

O GitHub Actions roda tudo isso a cada envio.

### Quando a API mudar

O site gera os tipos a partir do contrato da API, então uma mudança incompatível vira erro de compilação:

```bash
cd jacked-app
npm run api:contract && npm run api:types
```

## Ainda não tem

- Confirmação de email e recuperação de senha.
- Limite de tentativas de login compartilhado: hoje ele fica na memória e vale para um processo só.
- GIF para todos os exercícios: 13 dos 48 têm.

Créditos de terceiros em [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
