<div align="center">

<img src="public/brand-logo.png" alt="Côra" width="130" />

# Côra — Gestão Completa para Cafeterias

**PDV, mesas, caixa, cardápio, delivery e estoque numa plataforma multi-tenant para cafeterias e franquias — com assistente de IA, relatórios e planos.**

O **Côra** é um SaaS de gestão para **cafeterias e franquias**: ponto de venda (PDV), controle de **mesas** e **caixa**, **cardápio** digital, **delivery**, **estoque**, **clientes** e **relatórios** — com assistente de IA e administração multi-loja. Cada unidade opera isolada, com cobrança recorrente.

🔗 **Produção:** [coffee-micro-saas.vercel.app](https://coffee-micro-saas.vercel.app)

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Radix UI](https://img.shields.io/badge/Radix_UI-161618?style=for-the-badge&logo=radixui&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![IA](https://img.shields.io/badge/IA-8A2BE2?style=for-the-badge&logo=openai&logoColor=white)

</div>

---

## 🎯 O que é o Côra

Um **PDV + gestão** feito para cafeterias: registra vendas, organiza mesas, fecha caixa, publica o cardápio, controla estoque e delivery, e ainda responde perguntas sobre a operação via IA.

## 👥 Para quem serve

- **Cafeterias** independentes que querem sair do caderno.
- **Franquias** com várias unidades (multi-loja).
- Operações que precisam de **PDV + estoque + delivery** integrados.

## ✨ Funcionalidades

- **PDV** — ponto de venda ágil (`/app/pos`)
- **Mesas e caixa** — controle de mesas e fechamento de caixa (`/app/tables`, `/app/cash`)
- **Cardápio** — cardápio digital (`/app/menu`)
- **Delivery** — pedidos e entregas (`/app/delivery`)
- **Estoque** — insumos e reposição (`/app/stock`)
- **Clientes e relatórios** — (`/app/customers`, `/app/reports`)
- **Assistente IA** — consultas sobre a operação (`/app/assistant`, `/api/ai/chat`)
- **Admin multi-loja** — planos, pagamentos, flags, franquias

## 💳 Billing (Stripe)

`/api/stripe/checkout` → `/api/stripe/webhook` (assinado) → `/api/stripe/portal`. Multi-loja por franquia.

## 🧰 Stack tecnológica

- **Next.js** (App Router) · **React** · **TypeScript**
- **Tailwind CSS** + **Radix UI**
- **Supabase** (`@supabase/ssr`, Postgres, Auth, RLS)
- **Stripe** (assinaturas)
- **IA** (`/api/ai/chat`)
- **Vercel** (deploy)

## 🧭 Rotas principais

- **Público**: `/`, `/login`, `/reset-password`, `/onboarding`
- **App**: `/app`, `/app/pos`, `/app/tables`, `/app/cash`, `/app/menu`, `/app/delivery`, `/app/stock`, `/app/customers`, `/app/reports`, `/app/assistant`, `/app/settings`, `/app/billing`
- **Admin**: `/admin`, `/admin/plans`, `/admin/payments`, `/admin/flags`, `/admin/franchises`, `/admin/settings`
- **API**: `/api/ai/chat`, `/api/stripe/checkout`, `/api/stripe/webhook`, `/api/stripe/portal`

## 🔐 Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## ▶️ Como rodar localmente

```bash
npm install\ncp .env.example .env.local   # preencha as variáveis\nnpm run dev
```

## 📜 Scripts

| Script | Ação |\n|---|---|\n| `npm run dev` | desenvolvimento |\n| `npm run build` | build de produção |\n| `npm run start` | sobe o build |\n| `npm run lint` | lint |

## 🛡️ Segurança

- Autenticação e isolamento de dados por conta (RLS no Supabase).\n- Webhooks de pagamento assinados; chave `service_role` restrita ao servidor.\n- 2FA quando disponível e boas práticas de headers/CSP.

## 🗺️ Roadmap

- Impressão de comanda/cozinha (KDS)
- Integração com iFood/Rappi
- Programa de fidelidade
- Pagamento PIX no PDV

## 📄 Licença

Projeto proprietário. Todos os direitos reservados ao autor.

---

<div align="center">
Feito com ❤ · <a href="https://coffee-micro-saas.vercel.app">coffee-micro-saas.vercel.app</a>
</div>
