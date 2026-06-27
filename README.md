# ☕ Côra · Café SaaS

Plataforma **multi-tenant** de gestão para cafeterias, coffee shops e franquias.
PDV multicanal, cardápio, mesas, caixa, estoque, delivery, financeiro, BI e IA — num só lugar.

🔗 **Produção:** https://coffee-micro-saas.vercel.app

## Stack
- **Next.js 14** (App Router, RSC) · **TypeScript** · **Tailwind** + shadcn/ui (design Côra)
- **Supabase** (Postgres 17, Auth, Storage, RLS multi-tenant, pgvector, FTS, pg_cron)
- **Stripe** (assinaturas, trial 14d, reembolso 7d, webhooks, portal)
- **IA**: Anthropic / OpenAI (assistente com contexto do negócio)
- **framer-motion** · recharts · Cormorant Garamond + Manrope

## Arquitetura multi-tenant
`companies` (tenant) → `franchises` → `units` (filiais) → `memberships` (papéis).
Isolamento por RLS (`can_access_company` / `can_manage_company`). Cookie `company`/`unit`
resolve o tenant ativo. Onboarding cria empresa + unidade + categorias + mesas via RPC.

## Módulos
PDV (balcão/mesa/delivery/retirada/drive/QR), mesas, cardápio, caixa (abertura/sangria/fechamento),
estoque (insumos/CMV/alertas), clientes (fidelidade/cashback), delivery, relatórios/BI,
assistente IA, billing — e painel admin com 15 módulos + 2FA Telegram.

## Documentação
- [`DESIGN.md`](./DESIGN.md) — Design System Côra · [`admin.md`](./admin.md) — Painel admin
- [`plano-preco.md`](./plano-preco.md) — Planos e monetização
- [`supabase/schema.sql`](./supabase/schema.sql) — Esquema multi-tenant completo
- [`supabase/cron.sql`](./supabase/cron.sql) — Jobs agendados

## Desenvolvimento
```bash
npm install
cp .env.example .env.local   # preencha as chaves
npm run dev
```
