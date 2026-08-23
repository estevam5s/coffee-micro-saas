# 🛡️ Painel Administrativo — Côra · Café SaaS

Rota `/admin`. Acesso restrito a `role IN ('admin','superadmin')` (via `requireAdmin()` + RLS).
**2FA por Telegram** (gateway SecSaaS) exigido para o e-mail admin. Mesmo Design System Côra.

## Módulos (15)
1. **Dashboard** — KPIs (empresas, receita, assinaturas, IA, unidades, pedidos, conversão trial→pago).
2. **Empresas** — tenants, plano, nº de unidades, tipo (empresa/franqueadora).
3. **Franquias** — franquias da rede, royalties.
4. **Usuários** — papéis, bloqueio.
5. **Planos** — catálogo sincronizado com Stripe (Free/Starter/Professional/Business/Franquias/Enterprise).
6. **Assinaturas** — status, ciclo, renovação, cancelamentos.
7. **Pagamentos** — transações, receita líquida, reembolsos.
8. **Analytics** — séries de crescimento (empresas/pedidos) com gráficos.
9. **Auditoria** — eventos administrativos sensíveis.
10. **Logs** — execuções de cron/processos.
11. **Inteligência Artificial** — uso por funcionalidade, empresas usando.
12. **Feature Flags** — liga/desliga funcionalidades (delivery, KDS, IA, fidelidade, multi-unidade).
13. **Monitoramento** — saúde dos serviços (DB, Stripe, IA, storage).
14. **Suporte** — tickets de clientes.
15. **Configurações** — parâmetros globais (branding, billing, IA) em JSON.

## Segurança
- Páginas server-side com `createAdminClient()` (service_role) atrás de `requireAdmin()`.
- RLS no banco: tabelas admin-only (`audit_log`, `app_settings`, `feature_flags`) com policy `is_admin()`.
- Server Actions (`toggleFlag`, `updateSetting`) revalidam `requireAdmin()`.
- 2FA aditivo: nunca trava o login; degrade gracioso se o gateway falhar.
- Credenciais admin: contato@estevamsouza.com.br.
