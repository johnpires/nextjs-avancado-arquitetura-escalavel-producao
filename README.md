# ProjectFlow — Aplicação SaaS com Next.js Avançado

Projeto final do curso **Next.js Avançado: Arquitetura Escalável e Aplicações de Produção** da plataforma [DestinoDev](https://destinodev.com).

Uma plataforma SaaS de gerenciamento de projetos completa, com autenticação, multi-tenancy, assinaturas via Stripe e deploy em produção na Vercel.

## 🚀 Tecnologias

- **Framework:** Next.js 14+ (App Router)
- **Linguagem:** TypeScript
- **Banco de Dados:** PostgreSQL via [Neon](https://neon.tech) (serverless)
- **ORM:** Prisma
- **Autenticação:** NextAuth.js v5
- **Pagamentos:** Stripe
- **UI:** Tailwind CSS + shadcn/ui
- **Deploy:** Vercel
- **Monitoramento:** Sentry + Vercel Analytics
- **Testes:** Vitest + Playwright

## 📋 Funcionalidades

- ✅ Autenticação com Email/Senha e GitHub OAuth
- ✅ Criação e gerenciamento de organizações (multi-tenant)
- ✅ Projetos e tarefas com Kanban Board
- ✅ Gerenciamento de membros com RBAC (Owner, Admin, Member, Viewer)
- ✅ Planos de assinatura: Free, Pro, Enterprise (via Stripe)
- ✅ Dashboard com métricas em tempo real
- ✅ Streaming com Suspense para carregamento progressivo
- ✅ Server Actions com validação Zod
- ✅ Optimistic Updates no Kanban
- ✅ Middleware de proteção de rotas
- ✅ Edge Runtime para baixa latência

## ⚙️ Pré-requisitos

- Node.js 20+
- PostgreSQL (recomendamos [Neon](https://neon.tech) para serverless)
- Conta no [Stripe](https://stripe.com) (modo teste para desenvolvimento)
- Conta no [GitHub](https://github.com) para OAuth

## 🛠️ Instalação e Setup

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/projectflow.git
cd projectflow
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env.local
```

Edite o `.env.local` com suas credenciais (veja a seção de variáveis abaixo).

### 4. Configure o banco de dados

```bash
# Gera o cliente Prisma
npx prisma generate

# Executa as migrações
npx prisma migrate dev --name init

# (Opcional) Popula com dados de exemplo
npx prisma db seed
```

### 5. Configure o Stripe (webhooks locais)

```bash
# Instale o Stripe CLI
brew install stripe/stripe-cli/stripe

# Faça login
stripe login

# Inicie o listener de webhooks
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

### 6. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## 🔑 Variáveis de Ambiente

```env
# Banco de Dados (Neon recomendado)
DATABASE_URL="postgresql://user:pass@pooler.neon.tech/projectflow?pgbouncer=true"
DIRECT_URL="postgresql://user:pass@direct.neon.tech/projectflow"

# NextAuth.js
NEXTAUTH_SECRET="gere-com-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"

# GitHub OAuth
# Crie em: https://github.com/settings/applications/new
GITHUB_ID="seu-client-id"
GITHUB_SECRET="seu-client-secret"

# Stripe
# Chaves em: https://dashboard.stripe.com/test/apikeys
STRIPE_SECRET_KEY="sk_test_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..." # gerado pelo stripe listen

# IDs dos produtos/preços no Stripe
STRIPE_PRO_PRICE_ID="price_..."
STRIPE_ENTERPRISE_PRICE_ID="price_..."

# App
APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Sentry (opcional em desenvolvimento)
SENTRY_DSN="https://..."
NEXT_PUBLIC_SENTRY_DSN="https://..."
```

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── (auth)/                  ← Telas de autenticação
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/             ← App principal (protegido)
│   │   ├── layout.tsx           ← Layout com Sidebar
│   │   └── [orgSlug]/
│   │       ├── page.tsx         ← Dashboard overview
│   │       ├── projects/        ← CRUD de projetos
│   │       ├── tasks/           ← Kanban de tarefas
│   │       ├── members/         ← Gerenciamento de membros
│   │       └── settings/        ← Configurações e billing
│   ├── api/
│   │   ├── auth/[...nextauth]/  ← NextAuth handlers
│   │   └── webhooks/stripe/     ← Webhook do Stripe
│   └── layout.tsx               ← Root Layout
├── components/
│   ├── ui/                      ← Componentes base (shadcn/ui)
│   ├── KanbanBoard.tsx
│   ├── Sidebar.tsx
│   └── ...
├── lib/
│   ├── db.ts                    ← Instância Prisma
│   ├── auth.ts                  ← Configuração NextAuth
│   └── stripe.ts                ← Instância Stripe + PLANS
├── actions/                     ← Server Actions
│   ├── organizations.ts
│   ├── projects.ts
│   ├── tasks.ts
│   └── billing.ts
├── repositories/                ← Padrão Repository
│   ├── organization.repository.ts
│   ├── project.repository.ts
│   └── task.repository.ts
└── types/                       ← Tipos TypeScript globais
prisma/
├── schema.prisma                ← Schema do banco
└── seed.ts                      ← Script de seed
```

## 🧪 Testes

```bash
# Testes unitários e de integração
npm test

# Testes com cobertura
npm run test:coverage

# Testes E2E (requer app rodando)
npm run test:e2e

# UI do Playwright
npm run test:e2e:ui
```

## 🚀 Deploy na Vercel

```bash
# Deploy de preview
vercel

# Deploy em produção
vercel --prod
```

Ou conecte o repositório GitHub à Vercel para deploy automático a cada push para `main`.

## 📖 Curso Completo

Este projeto foi construído no curso **Next.js Avançado: Arquitetura Escalável e Aplicações de Produção** disponível gratuitamente em [destinodev.com](https://destinodev.com).

O curso cobre:
- App Router avançado (Route Groups, Parallel Routes, Intercepting Routes)
- React Server Components e Data Fetching
- Server Actions com validação e Optimistic Updates
- Autenticação robusta com NextAuth.js v5 e RBAC
- Performance: Core Web Vitals, ISR, Edge Runtime
- Testes: Vitest, Testing Library e Playwright
- CI/CD com GitHub Actions
- Monorepos com Turborepo

## 📄 Licença

MIT — use livremente em seus projetos.
