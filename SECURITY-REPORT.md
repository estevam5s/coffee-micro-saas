# Relatório de Segurança da Informação — .

**Data:** 2026-07-02 22:08 · **Score:** 69/100 (nota **C**) · **Findings:** 17

| Severidade | Qtd |
|---|---|
| critical | 0 |
| high | 1 |
| medium | 1 |
| low | 7 |
| info | 8 |

## Sumário executivo

Nenhuma vulnerabilidade crítica detectada pelos scanners automáticos. Revisar findings de severidade Alta.

## Findings

### [HIGH] Deps high: 4
- **OWASP:** A06 Vulnerable & Outdated Components
- **Nota/Correção:** npm audit fix

### [MEDIUM] Deps moderate: 1
- **OWASP:** A06 Vulnerable & Outdated Components
- **Nota/Correção:** npm audit fix

### [LOW] CSP fraca
- **OWASP:** A05 Security Misconfiguration
- **Nota/Correção:** CSP permite unsafe-inline/eval sem nonce

### [LOW] Supabase service_role JWT
- **OWASP:** A01 Broken Access Control
- **Local:** `.env.local:4`
- **Evidência:** `eyJhbGciOiJI…(219 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Stripe secret key
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:9`
- **Evidência:** `sk_live_51Tn…(107 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Stripe webhook secret
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:11`
- **Evidência:** `whsec_L0lHbk…(38 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase mgmt PAT
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `.env.local:5`
- **Evidência:** `sbp_b481f4a1…(44 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase service_role JWT
- **OWASP:** A01 Broken Access Control
- **Local:** `supabase.txt:6`
- **Evidência:** `eyJhbGciOiJI…(219 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [LOW] Supabase mgmt PAT
- **OWASP:** A02/A07 Cryptographic Failures / Secrets
- **Local:** `supabase.txt:7`
- **Evidência:** `sbp_b481f4a1…(44 chars)`
- **Nota/Correção:** gitignored (não vai ao repo) — mitigado; ainda assim mover p/ env/secret manager e verificar histórico git

### [INFO] Tabela acessível (0 linhas): profiles
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): customers
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): subscriptions
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): payments
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): orders
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): companies
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Tabela acessível (0 linhas): notifications
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 200 sem linhas — RLS provavelmente OK (ou vazia)

### [INFO] Resumo Supabase
- **OWASP:** A01 Broken Access Control
- **Nota/Correção:** 7 tabelas candidatas acessíveis, 0 com LEITURA anônima de dados

## Plano de correção (prioridade)

1. **Crítico** — rotacionar segredos vazados + remover do código/histórico; fechar acesso anônimo (RLS).
2. **Alto** — cookies Secure/HttpOnly/SameSite, auth em rotas, XSS/redirect, webhook Stripe, deps CVE.
3. **Médio** — headers (HSTS/CSP/X-Frame), CORS restrito, rate limiting.
4. **Baixo/Info** — hardening incremental, remover headers de versão, Permissions-Policy.

> Após corrigir, reexecute os scanners (retest) para validar. Alinhado a OWASP Top 10 2021 / NIST CSF.

---
## Correções aplicadas (2026-07-02)
- **Cabeçalhos** (next.config.mjs `headers()` + `poweredByHeader:false`): CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS. X-Powered-By removido. Verificado live (headers 6 → ~1).
- **Já seguro:** RLS 0 tabelas anônimas (scan role=anon); 0 findings de endpoints (webhook Stripe, auth, redirect, XSS/SQLi refletido); `.env*`/`supabase.txt` gitignored e NÃO rastreados; sem segredo no histórico git; findings LOW de secret são todos em .env gitignored → mitigados.
- **Pendente (major, não aplicado):** Next 14.2.35 → ≥15.5.16 (4 highs = advisories Next, majoritariamente DoS self-hosted mitigado pela Vercel). Recomendado em janela dedicada.
