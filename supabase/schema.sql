-- ============================================================================
-- Côra · Café SaaS — Plataforma Multi-Tenant de Gestão para Cafeterias
-- Esquema de produção único e completo (Supabase / PostgreSQL 17)
-- ----------------------------------------------------------------------------
-- Multi-tenant por `company_id` (empresa) + `unit_id` (unidade/filial).
-- Inclui: extensões, enums, tabelas normalizadas, índices, constraints, RLS,
-- policies, triggers, functions, views, FTS, pgvector e auditoria.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 0. EXTENSÕES
-- ----------------------------------------------------------------------------
create extension if not exists "uuid-ossp"  with schema extensions;
create extension if not exists pgcrypto     with schema extensions;
create extension if not exists vector       with schema extensions;
create extension if not exists pg_trgm      with schema extensions;
create extension if not exists unaccent     with schema extensions;
set search_path = public, extensions, pg_catalog;

-- ----------------------------------------------------------------------------
-- 1. HELPERS
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create or replace function public.normalize_text(t text)
returns text language sql immutable as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(t, '')));
$$;

-- ----------------------------------------------------------------------------
-- 2. ENUMS
-- ----------------------------------------------------------------------------
do $$ begin create type public.user_role as enum ('user','admin','superadmin'); exception when duplicate_object then null; end $$;
do $$ begin create type public.member_role as enum ('owner','admin','manager','cashier','waiter','barista','kitchen','viewer'); exception when duplicate_object then null; end $$;
do $$ begin create type public.plan_tier as enum ('free','starter','professional','business','enterprise','franquia'); exception when duplicate_object then null; end $$;
do $$ begin create type public.subscription_status as enum ('trialing','active','past_due','canceled','incomplete','incomplete_expired','unpaid','paused'); exception when duplicate_object then null; end $$;
do $$ begin create type public.order_channel as enum ('balcao','mesa','delivery','retirada','drive','qrcode','online','tablet'); exception when duplicate_object then null; end $$;
do $$ begin create type public.order_status as enum ('novo','preparo','pronto','entregue','cancelado'); exception when duplicate_object then null; end $$;
do $$ begin create type public.payment_method as enum ('dinheiro','pix','credito','debito','voucher','cashback','online'); exception when duplicate_object then null; end $$;
do $$ begin create type public.table_status as enum ('livre','ocupada','reservada','conta','limpeza'); exception when duplicate_object then null; end $$;
do $$ begin create type public.cash_status as enum ('aberto','fechado'); exception when duplicate_object then null; end $$;
do $$ begin create type public.stock_move_type as enum ('entrada','saida','perda','ajuste','producao','transferencia'); exception when duplicate_object then null; end $$;
do $$ begin create type public.fin_kind as enum ('receita','despesa'); exception when duplicate_object then null; end $$;
do $$ begin create type public.ai_feature as enum ('forecast_sales','forecast_demand','suggest_purchase','suggest_price','promo','analysis','waste','recommend','assistant','chatbot','campaign','insight','score'); exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------------------------
-- 3. PROFILES (espelho de auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text unique not null,
  full_name     text,
  avatar_url    text,
  phone         text,
  role          public.user_role not null default 'user',
  locale        text not null default 'pt-BR',
  theme         text not null default 'light',
  is_blocked    boolean not null default false,
  last_seen_at  timestamptz default now(),
  metadata      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. PLANS (catálogo de billing)
-- ----------------------------------------------------------------------------
create table if not exists public.plans (
  id            uuid primary key default gen_random_uuid(),
  slug          public.plan_tier unique not null,
  name          text not null,
  description   text,
  price_monthly numeric(10,2) not null default 0,
  price_yearly  numeric(10,2) not null default 0,
  currency      text not null default 'BRL',
  stripe_price_id_monthly text,
  stripe_price_id_yearly  text,
  stripe_product_id       text,
  features      jsonb not null default '[]'::jsonb,
  limits        jsonb not null default '{}'::jsonb,
  is_active     boolean not null default true,
  is_featured   boolean not null default false,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
drop trigger if exists trg_plans_updated on public.plans;
create trigger trg_plans_updated before update on public.plans for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. COMPANIES (tenant raiz) + FRANCHISES + UNITS + MEMBERS
-- ----------------------------------------------------------------------------
create table if not exists public.companies (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          text unique not null,
  legal_name    text,
  document      text,                       -- CNPJ
  logo_url      text,
  owner_id      uuid not null references public.profiles(id) on delete restrict,
  plan          public.plan_tier not null default 'free',
  is_franchisor boolean not null default false,
  stripe_customer_id text unique,
  trial_ends_at timestamptz default (now() + interval '14 days'),
  settings      jsonb not null default '{}'::jsonb,
  custom_domain text unique,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
drop trigger if exists trg_companies_updated on public.companies;
create trigger trg_companies_updated before update on public.companies for each row execute function public.set_updated_at();

create table if not exists public.franchises (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references public.companies(id) on delete cascade,
  name          text not null,
  code          text,
  royalty_pct   numeric(5,2) default 0,
  created_at    timestamptz not null default now()
);

create table if not exists public.units (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references public.companies(id) on delete cascade,
  franchise_id  uuid references public.franchises(id) on delete set null,
  name          text not null,
  slug          text not null,
  address       jsonb not null default '{}'::jsonb,
  phone         text,
  timezone      text not null default 'America/Sao_Paulo',
  is_active     boolean not null default true,
  settings      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (company_id, slug)
);
drop trigger if exists trg_units_updated on public.units;
create trigger trg_units_updated before update on public.units for each row execute function public.set_updated_at();

create table if not exists public.memberships (
  company_id  uuid not null references public.companies(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  unit_id     uuid references public.units(id) on delete cascade,
  role        public.member_role not null default 'owner',
  invited_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now(),
  primary key (company_id, user_id)
);

-- ----------------------------------------------------------------------------
-- 6. CARDÁPIO: categories, products, variations, modifiers, combos
-- ----------------------------------------------------------------------------
create table if not exists public.menu_categories (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  name        text not null,
  icon        text default '☕',
  position    int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.products (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references public.companies(id) on delete cascade,
  category_id   uuid references public.menu_categories(id) on delete set null,
  name          text not null,
  description   text,
  sku           text,
  price         numeric(10,2) not null default 0,
  cost          numeric(10,2) not null default 0,
  image_url     text,
  is_active     boolean not null default true,
  is_seasonal   boolean not null default false,
  available     boolean not null default true,
  position      int not null default 0,
  tags          text[] default '{}',
  fts           tsvector,
  embedding     vector(1536),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create or replace function public.products_fts_trigger()
returns trigger language plpgsql as $$
begin
  new.fts := setweight(to_tsvector('portuguese', coalesce(new.name,'')), 'A')
          || setweight(to_tsvector('portuguese', coalesce(new.description,'')), 'B');
  return new;
end; $$;
drop trigger if exists trg_products_fts on public.products;
create trigger trg_products_fts before insert or update of name, description on public.products for each row execute function public.products_fts_trigger();
drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated before update on public.products for each row execute function public.set_updated_at();

create table if not exists public.product_variations (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  name        text not null,                -- ex.: "Pequeno", "Grande"
  price_delta numeric(10,2) not null default 0,
  is_default  boolean not null default false,
  position    int not null default 0
);

create table if not exists public.modifier_groups (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  name        text not null,                -- ex.: "Adicionais", "Leite"
  min_select  int not null default 0,
  max_select  int not null default 1,
  created_at  timestamptz not null default now()
);
create table if not exists public.modifiers (
  id          uuid primary key default gen_random_uuid(),
  group_id    uuid not null references public.modifier_groups(id) on delete cascade,
  name        text not null,
  price       numeric(10,2) not null default 0,
  position    int not null default 0
);
create table if not exists public.product_modifier_groups (
  product_id uuid not null references public.products(id) on delete cascade,
  group_id   uuid not null references public.modifier_groups(id) on delete cascade,
  primary key (product_id, group_id)
);

create table if not exists public.combos (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  name        text not null,
  price       numeric(10,2) not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);
create table if not exists public.combo_items (
  combo_id   uuid not null references public.combos(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity   int not null default 1,
  primary key (combo_id, product_id)
);

-- ----------------------------------------------------------------------------
-- 7. MESAS
-- ----------------------------------------------------------------------------
create table if not exists public.tables (
  id          uuid primary key default gen_random_uuid(),
  unit_id     uuid not null references public.units(id) on delete cascade,
  number      int not null,
  label       text,
  seats       int not null default 2,
  status      public.table_status not null default 'livre',
  pos_x       int default 0,
  pos_y       int default 0,
  occupied_at timestamptz,
  created_at  timestamptz not null default now(),
  unique (unit_id, number)
);

create table if not exists public.reservations (
  id          uuid primary key default gen_random_uuid(),
  unit_id     uuid not null references public.units(id) on delete cascade,
  table_id    uuid references public.tables(id) on delete set null,
  customer_name text not null,
  phone       text,
  party_size  int not null default 2,
  reserved_at timestamptz not null,
  status      text not null default 'confirmada',
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. CLIENTES (CRM + fidelidade)
-- ----------------------------------------------------------------------------
create table if not exists public.customers (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  name        text not null,
  email       text,
  phone       text,
  document    text,
  birthday    date,
  notes       text,
  loyalty_points int not null default 0,
  cashback_balance numeric(10,2) not null default 0,
  total_spent numeric(12,2) not null default 0,
  orders_count int not null default 0,
  tags        text[] default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
drop trigger if exists trg_customers_updated on public.customers;
create trigger trg_customers_updated before update on public.customers for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. CAIXA
-- ----------------------------------------------------------------------------
create table if not exists public.cash_sessions (
  id          uuid primary key default gen_random_uuid(),
  unit_id     uuid not null references public.units(id) on delete cascade,
  opened_by   uuid references public.profiles(id) on delete set null,
  closed_by   uuid references public.profiles(id) on delete set null,
  status      public.cash_status not null default 'aberto',
  opening_amount numeric(10,2) not null default 0,
  closing_amount numeric(10,2),
  expected_amount numeric(10,2),
  difference  numeric(10,2),
  opened_at   timestamptz not null default now(),
  closed_at   timestamptz,
  notes       text
);
create table if not exists public.cash_movements (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.cash_sessions(id) on delete cascade,
  kind        text not null,                -- sangria | suprimento | venda | ajuste
  amount      numeric(10,2) not null,
  method      public.payment_method,
  description text,
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 10. PEDIDOS
-- ----------------------------------------------------------------------------
create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references public.companies(id) on delete cascade,
  unit_id       uuid not null references public.units(id) on delete cascade,
  number        bigint not null,
  channel       public.order_channel not null default 'balcao',
  status        public.order_status not null default 'novo',
  table_id      uuid references public.tables(id) on delete set null,
  customer_id   uuid references public.customers(id) on delete set null,
  cash_session_id uuid references public.cash_sessions(id) on delete set null,
  created_by    uuid references public.profiles(id) on delete set null,
  subtotal      numeric(10,2) not null default 0,
  discount      numeric(10,2) not null default 0,
  service_fee   numeric(10,2) not null default 0,
  delivery_fee  numeric(10,2) not null default 0,
  total         numeric(10,2) not null default 0,
  notes         text,
  prepared_at   timestamptz,
  delivered_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated before update on public.orders for each row execute function public.set_updated_at();

create table if not exists public.order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  name        text not null,
  quantity    int not null default 1,
  unit_price  numeric(10,2) not null default 0,
  total       numeric(10,2) not null default 0,
  modifiers   jsonb not null default '[]'::jsonb,
  notes       text,
  status      public.order_status not null default 'novo'
);

create table if not exists public.order_payments (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  method      public.payment_method not null,
  amount      numeric(10,2) not null,
  created_at  timestamptz not null default now()
);

-- Numeração sequencial de pedidos por empresa
create or replace function public.orders_set_number()
returns trigger language plpgsql security definer set search_path = public as $$
declare nxt bigint;
begin
  if new.number is null or new.number = 0 then
    select coalesce(max(number),0)+1 into nxt from public.orders where company_id = new.company_id;
    new.number := nxt;
  end if;
  return new;
end; $$;
drop trigger if exists trg_orders_number on public.orders;
create trigger trg_orders_number before insert on public.orders for each row execute function public.orders_set_number();

-- ----------------------------------------------------------------------------
-- 11. ESTOQUE
-- ----------------------------------------------------------------------------
create table if not exists public.suppliers (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  name        text not null,
  contact     text,
  phone       text,
  email       text,
  created_at  timestamptz not null default now()
);
create table if not exists public.ingredients (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  unit_id     uuid references public.units(id) on delete cascade,
  name        text not null,
  unit_measure text not null default 'un',  -- kg, g, L, ml, un
  quantity    numeric(12,3) not null default 0,
  min_quantity numeric(12,3) not null default 0,
  cost        numeric(10,2) not null default 0,
  supplier_id uuid references public.suppliers(id) on delete set null,
  expires_at  date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
drop trigger if exists trg_ingredients_updated on public.ingredients;
create trigger trg_ingredients_updated before update on public.ingredients for each row execute function public.set_updated_at();

create table if not exists public.recipes (
  product_id    uuid not null references public.products(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id) on delete cascade,
  quantity      numeric(12,3) not null default 0,
  primary key (product_id, ingredient_id)
);

create table if not exists public.stock_movements (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references public.companies(id) on delete cascade,
  ingredient_id uuid references public.ingredients(id) on delete cascade,
  type          public.stock_move_type not null,
  quantity      numeric(12,3) not null,
  cost          numeric(10,2) default 0,
  reason        text,
  created_by    uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now()
);

create table if not exists public.purchases (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  supplier_id uuid references public.suppliers(id) on delete set null,
  total       numeric(12,2) not null default 0,
  status      text not null default 'pendente',
  items       jsonb not null default '[]'::jsonb,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 12. DELIVERY
-- ----------------------------------------------------------------------------
create table if not exists public.delivery_zones (
  id          uuid primary key default gen_random_uuid(),
  unit_id     uuid not null references public.units(id) on delete cascade,
  name        text not null,
  fee         numeric(10,2) not null default 0,
  min_order   numeric(10,2) not null default 0,
  eta_minutes int not null default 40
);
create table if not exists public.couriers (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  name        text not null,
  phone       text,
  is_active   boolean not null default true
);
create table if not exists public.deliveries (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  courier_id  uuid references public.couriers(id) on delete set null,
  zone_id     uuid references public.delivery_zones(id) on delete set null,
  address     jsonb not null default '{}'::jsonb,
  status      text not null default 'aguardando',
  eta_minutes int,
  dispatched_at timestamptz,
  delivered_at  timestamptz
);

-- ----------------------------------------------------------------------------
-- 13. FINANCEIRO
-- ----------------------------------------------------------------------------
create table if not exists public.fin_categories (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  name        text not null,
  kind        public.fin_kind not null
);
create table if not exists public.fin_entries (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  unit_id     uuid references public.units(id) on delete cascade,
  category_id uuid references public.fin_categories(id) on delete set null,
  kind        public.fin_kind not null,
  description text not null,
  amount      numeric(12,2) not null,
  due_date    date,
  paid_at     timestamptz,
  status      text not null default 'pendente',
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 14. IA + NOTIFICAÇÕES + INTEGRAÇÕES
-- ----------------------------------------------------------------------------
create table if not exists public.ai_usage (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid references public.companies(id) on delete cascade,
  user_id     uuid references public.profiles(id) on delete set null,
  feature     public.ai_feature not null,
  model       text,
  tokens_in   int default 0,
  tokens_out  int default 0,
  created_at  timestamptz not null default now()
);
create table if not exists public.ai_insights (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  unit_id     uuid references public.units(id) on delete cascade,
  kind        public.ai_feature not null,
  title       text not null,
  body        text,
  data        jsonb default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  company_id  uuid references public.companies(id) on delete cascade,
  type        text not null default 'info',
  title       text not null,
  body        text,
  link        text,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
create table if not exists public.integrations (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  provider    text not null,                -- whatsapp, ifood, mercadopago, google_maps...
  status      text not null default 'disconnected',
  config      jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  unique (company_id, provider)
);

-- ----------------------------------------------------------------------------
-- 15. BILLING: subscriptions, payments, usage
-- ----------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid references public.companies(id) on delete cascade,
  plan_id     uuid references public.plans(id) on delete set null,
  plan_slug   public.plan_tier not null default 'free',
  stripe_customer_id     text,
  stripe_subscription_id text unique,
  status      public.subscription_status not null default 'trialing',
  interval    text not null default 'month',
  current_period_start timestamptz,
  current_period_end   timestamptz,
  cancel_at_period_end boolean not null default false,
  trial_ends_at        timestamptz,
  canceled_at          timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
drop trigger if exists trg_subs_updated on public.subscriptions;
create trigger trg_subs_updated before update on public.subscriptions for each row execute function public.set_updated_at();

create table if not exists public.payments (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid references public.companies(id) on delete set null,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  stripe_invoice_id text,
  amount      numeric(10,2) not null default 0,
  currency    text not null default 'BRL',
  status      text not null default 'paid',
  is_refunded boolean not null default false,
  refunded_at timestamptz,
  invoice_url text,
  created_at  timestamptz not null default now()
);
create table if not exists public.usage_counters (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies(id) on delete cascade,
  metric      text not null,
  period      text not null default to_char(now(),'YYYY-MM'),
  value       int not null default 0,
  updated_at  timestamptz not null default now(),
  unique (company_id, metric, period)
);

-- ----------------------------------------------------------------------------
-- 16. ADMIN: feature flags, settings, audit
-- ----------------------------------------------------------------------------
create table if not exists public.feature_flags (
  key text primary key, description text, is_enabled boolean not null default false,
  rollout jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
create table if not exists public.app_settings (
  key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now()
);
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text, company_id uuid, action text not null, entity text, entity_id text,
  metadata jsonb not null default '{}'::jsonb, ip text, created_at timestamptz not null default now()
);
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(id) on delete set null,
  user_id uuid references public.profiles(id) on delete set null,
  email text, subject text not null, message text not null,
  status text not null default 'open', priority text not null default 'medium',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.cron_run_log (
  id uuid primary key default gen_random_uuid(), job text not null, status text not null default 'ok',
  detail text, ran_at timestamptz not null default now()
);

-- ============================================================================
-- 17. ÍNDICES
-- ============================================================================
create index if not exists idx_memberships_user on public.memberships(user_id);
create index if not exists idx_units_company on public.units(company_id);
create index if not exists idx_products_company on public.products(company_id);
create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_fts on public.products using gin(fts);
create index if not exists idx_products_embedding on public.products using hnsw (embedding vector_cosine_ops);
create index if not exists idx_orders_company on public.orders(company_id, created_at desc);
create index if not exists idx_orders_unit on public.orders(unit_id, status);
create index if not exists idx_orders_status on public.orders(status) where status in ('novo','preparo','pronto');
create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_tables_unit on public.tables(unit_id);
create index if not exists idx_customers_company on public.customers(company_id);
create index if not exists idx_ingredients_company on public.ingredients(company_id);
create index if not exists idx_ingredients_low on public.ingredients(company_id) where quantity <= min_quantity;
create index if not exists idx_fin_company on public.fin_entries(company_id, created_at desc);
create index if not exists idx_ai_usage_company on public.ai_usage(company_id, created_at desc);
create index if not exists idx_subs_company on public.subscriptions(company_id);
create index if not exists idx_audit_created on public.audit_log(created_at desc);
create index if not exists idx_notifications_user on public.notifications(user_id, is_read);

-- ============================================================================
-- 18. FUNÇÕES DE SEGURANÇA (SECURITY DEFINER — evitam recursão de RLS)
-- ============================================================================
create or replace function public.is_admin(uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = uid and role in ('admin','superadmin'));
$$;

create or replace function public.user_companies(uid uuid default auth.uid())
returns setof uuid language sql stable security definer set search_path = public as $$
  select company_id from public.memberships where user_id = uid;
$$;

create or replace function public.can_access_company(c uuid, uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.memberships m where m.company_id = c and m.user_id = uid)
      or public.is_admin(uid);
$$;

create or replace function public.can_manage_company(c uuid, uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.memberships m where m.company_id = c and m.user_id = uid
                 and m.role in ('owner','admin','manager'))
      or public.is_admin(uid);
$$;

create or replace function public.company_of_unit(u uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select company_id from public.units where id = u;
$$;

-- ============================================================================
-- 19. TRIGGER: criação de profile ao registrar usuário
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare admin_email text := 'contato@estevamsouza.com.br';
begin
  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (new.id, new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url',
    case when new.email = admin_email then 'superadmin'::public.user_role else 'user'::public.user_role end)
  on conflict (id) do update set email = excluded.email;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ============================================================================
-- 20. FUNÇÃO DE ONBOARDING: cria empresa + unidade + membership + dados base
-- ============================================================================
create or replace function public.create_company(p_name text, p_slug text, p_unit_name text default 'Unidade Principal')
returns uuid language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); cid uuid; uid_unit uuid;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  insert into public.companies (name, slug, owner_id) values (p_name, p_slug, uid) returning id into cid;
  insert into public.units (company_id, name, slug) values (cid, p_unit_name, 'principal') returning id into uid_unit;
  insert into public.memberships (company_id, user_id, unit_id, role) values (cid, uid, uid_unit, 'owner');
  insert into public.subscriptions (company_id, plan_slug, status, trial_ends_at)
    values (cid, 'free', 'trialing', now() + interval '14 days');
  -- categorias e mesas iniciais
  insert into public.menu_categories (company_id, name, icon, position) values
    (cid,'Cafés','☕',0),(cid,'Bebidas geladas','🥤',1),(cid,'Doces & bolos','🍰',2),(cid,'Salgados','🥐',3);
  insert into public.tables (unit_id, number, seats) select uid_unit, g, 2 from generate_series(1,8) g;
  return cid;
end; $$;

-- ============================================================================
-- 21. BUSCA (FTS + SEMÂNTICA) de produtos
-- ============================================================================
create or replace function public.search_products(c uuid, q text, lim int default 30)
returns table (id uuid, name text, price numeric, rank real)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.price, ts_rank(p.fts, websearch_to_tsquery('portuguese', q)) as rank
  from public.products p
  where p.company_id = c and public.can_access_company(c)
    and (p.fts @@ websearch_to_tsquery('portuguese', q)
         or public.normalize_text(p.name) like '%'||public.normalize_text(q)||'%')
  order by rank desc nulls last, p.name limit lim;
$$;

create or replace function public.match_products(c uuid, query_embedding vector(1536), match_count int default 8)
returns table (id uuid, name text, similarity float)
language sql stable security definer set search_path = public, extensions as $$
  select p.id, p.name, 1 - (p.embedding <=> query_embedding) as similarity
  from public.products p
  where p.company_id = c and p.embedding is not null and public.can_access_company(c)
  order by p.embedding <=> query_embedding limit match_count;
$$;

-- ============================================================================
-- 22. VIEWS
-- ============================================================================
create or replace view public.admin_overview as
  select
    (select count(*) from public.profiles) as total_users,
    (select count(*) from public.companies) as total_companies,
    (select count(*) from public.companies where created_at > now()-interval '7 days') as new_companies_7d,
    (select count(*) from public.units) as total_units,
    (select count(*) from public.orders) as total_orders,
    (select count(*) from public.subscriptions where status='active') as active_subscriptions,
    (select count(*) from public.subscriptions where status='trialing') as trialing,
    (select coalesce(sum(amount),0) from public.payments where is_refunded=false) as gross_revenue,
    (select count(*) from public.ai_usage where created_at > now()-interval '30 days') as ai_calls_30d;

-- ============================================================================
-- 23. ROW LEVEL SECURITY
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.companies enable row level security;
alter table public.franchises enable row level security;
alter table public.units enable row level security;
alter table public.memberships enable row level security;
alter table public.menu_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variations enable row level security;
alter table public.modifier_groups enable row level security;
alter table public.modifiers enable row level security;
alter table public.product_modifier_groups enable row level security;
alter table public.combos enable row level security;
alter table public.combo_items enable row level security;
alter table public.tables enable row level security;
alter table public.reservations enable row level security;
alter table public.customers enable row level security;
alter table public.cash_sessions enable row level security;
alter table public.cash_movements enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_payments enable row level security;
alter table public.suppliers enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.stock_movements enable row level security;
alter table public.purchases enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.couriers enable row level security;
alter table public.deliveries enable row level security;
alter table public.fin_categories enable row level security;
alter table public.fin_entries enable row level security;
alter table public.ai_usage enable row level security;
alter table public.ai_insights enable row level security;
alter table public.notifications enable row level security;
alter table public.integrations enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.usage_counters enable row level security;
alter table public.feature_flags enable row level security;
alter table public.app_settings enable row level security;
alter table public.audit_log enable row level security;
alter table public.support_tickets enable row level security;

-- PROFILES
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update using (id = auth.uid() or public.is_admin());

-- PLANS (público)
drop policy if exists plans_select on public.plans;
create policy plans_select on public.plans for select using (true);
drop policy if exists plans_admin on public.plans;
create policy plans_admin on public.plans for all using (public.is_admin()) with check (public.is_admin());

-- COMPANIES
drop policy if exists companies_select on public.companies;
create policy companies_select on public.companies for select using (public.can_access_company(id));
drop policy if exists companies_insert on public.companies;
create policy companies_insert on public.companies for insert with check (owner_id = auth.uid());
drop policy if exists companies_update on public.companies;
create policy companies_update on public.companies for update using (public.can_manage_company(id));

-- MEMBERSHIPS
drop policy if exists memberships_all on public.memberships;
create policy memberships_all on public.memberships for all
  using (user_id = auth.uid() or public.can_manage_company(company_id))
  with check (public.can_manage_company(company_id) or user_id = auth.uid());

-- Macro: tabelas company-scoped (acesso = can_access_company)
do $$
declare t text;
  company_tables text[] := array['franchises','menu_categories','products','combos','customers',
    'suppliers','ingredients','stock_movements','purchases','couriers','fin_categories','fin_entries',
    'ai_insights','integrations','usage_counters'];
begin
  foreach t in array company_tables loop
    execute format('drop policy if exists %I_all on public.%I;', t, t);
    execute format('create policy %I_all on public.%I for all using (public.can_access_company(company_id)) with check (public.can_access_company(company_id));', t, t);
  end loop;
end $$;

-- UNITS (via company)
drop policy if exists units_all on public.units;
create policy units_all on public.units for all using (public.can_access_company(company_id)) with check (public.can_access_company(company_id));

-- ORDERS (via company)
drop policy if exists orders_all on public.orders;
create policy orders_all on public.orders for all using (public.can_access_company(company_id)) with check (public.can_access_company(company_id));

-- Tabelas filhas via unit
do $$
declare t text;
  unit_tables text[] := array['tables','reservations','cash_sessions','delivery_zones'];
begin
  foreach t in array unit_tables loop
    execute format('drop policy if exists %I_all on public.%I;', t, t);
    execute format('create policy %I_all on public.%I for all using (public.can_access_company(public.company_of_unit(unit_id))) with check (public.can_access_company(public.company_of_unit(unit_id)));', t, t);
  end loop;
end $$;

-- Tabelas filhas via order/product/group/session/recipe
drop policy if exists order_items_all on public.order_items;
create policy order_items_all on public.order_items for all using (exists (select 1 from public.orders o where o.id = order_id and public.can_access_company(o.company_id))) with check (exists (select 1 from public.orders o where o.id = order_id and public.can_access_company(o.company_id)));
drop policy if exists order_payments_all on public.order_payments;
create policy order_payments_all on public.order_payments for all using (exists (select 1 from public.orders o where o.id = order_id and public.can_access_company(o.company_id))) with check (exists (select 1 from public.orders o where o.id = order_id and public.can_access_company(o.company_id)));
drop policy if exists product_variations_all on public.product_variations;
create policy product_variations_all on public.product_variations for all using (exists (select 1 from public.products p where p.id = product_id and public.can_access_company(p.company_id))) with check (exists (select 1 from public.products p where p.id = product_id and public.can_access_company(p.company_id)));
drop policy if exists modifier_groups_all on public.modifier_groups;
create policy modifier_groups_all on public.modifier_groups for all using (public.can_access_company(company_id)) with check (public.can_access_company(company_id));
drop policy if exists modifiers_all on public.modifiers;
create policy modifiers_all on public.modifiers for all using (exists (select 1 from public.modifier_groups g where g.id = group_id and public.can_access_company(g.company_id))) with check (exists (select 1 from public.modifier_groups g where g.id = group_id and public.can_access_company(g.company_id)));
drop policy if exists product_modifier_groups_all on public.product_modifier_groups;
create policy product_modifier_groups_all on public.product_modifier_groups for all using (exists (select 1 from public.products p where p.id = product_id and public.can_access_company(p.company_id))) with check (true);
drop policy if exists combo_items_all on public.combo_items;
create policy combo_items_all on public.combo_items for all using (exists (select 1 from public.combos c where c.id = combo_id and public.can_access_company(c.company_id))) with check (true);
drop policy if exists recipes_all on public.recipes;
create policy recipes_all on public.recipes for all using (exists (select 1 from public.products p where p.id = product_id and public.can_access_company(p.company_id))) with check (true);
drop policy if exists cash_movements_all on public.cash_movements;
create policy cash_movements_all on public.cash_movements for all using (exists (select 1 from public.cash_sessions s join public.units u on u.id=s.unit_id where s.id = session_id and public.can_access_company(u.company_id))) with check (true);
drop policy if exists deliveries_all on public.deliveries;
create policy deliveries_all on public.deliveries for all using (exists (select 1 from public.orders o where o.id = order_id and public.can_access_company(o.company_id))) with check (true);

-- Billing (leitura por membro, escrita por service_role)
drop policy if exists subs_select on public.subscriptions;
create policy subs_select on public.subscriptions for select using (public.can_access_company(company_id));
drop policy if exists payments_select on public.payments;
create policy payments_select on public.payments for select using (public.can_access_company(company_id));

-- Notificações / AI usage
drop policy if exists notif_all on public.notifications;
create policy notif_all on public.notifications for all using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
drop policy if exists ai_usage_all on public.ai_usage;
create policy ai_usage_all on public.ai_usage for all using (public.can_access_company(company_id) or public.is_admin()) with check (public.can_access_company(company_id));

-- Admin-only
drop policy if exists flags_select on public.feature_flags;
create policy flags_select on public.feature_flags for select using (true);
drop policy if exists flags_admin on public.feature_flags;
create policy flags_admin on public.feature_flags for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists settings_admin on public.app_settings;
create policy settings_admin on public.app_settings for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists audit_admin on public.audit_log;
create policy audit_admin on public.audit_log for select using (public.is_admin());
drop policy if exists support_all on public.support_tickets;
create policy support_all on public.support_tickets for all using (user_id = auth.uid() or public.can_access_company(company_id) or public.is_admin()) with check (user_id = auth.uid() or public.is_admin() or public.can_access_company(company_id));

-- ============================================================================
-- 24. SEED — planos, settings, flags
-- ============================================================================
insert into public.plans (slug,name,description,price_monthly,price_yearly,is_featured,sort_order,features,limits) values
('free','Free','Para experimentar e operar uma cafeteria pequena',0,0,false,0,
 '["1 unidade","PDV balcão e mesa","Cardápio digital","Até 100 pedidos/mês","Relatórios básicos","1 usuário"]'::jsonb,
 '{"units":1,"users":1,"products":50,"orders_month":100,"ai_actions":20}'::jsonb),
('starter','Starter','Para a cafeteria que está crescendo',97,970,false,1,
 '["Tudo do Free","Pedidos ilimitados","Controle de caixa","Estoque básico","Clientes e fidelidade","Até 3 usuários","Suporte por e-mail"]'::jsonb,
 '{"units":1,"users":3,"products":300,"orders_month":-1,"ai_actions":200}'::jsonb),
('professional','Professional','Operação completa com delivery e BI',197,1970,true,2,
 '["Tudo do Starter","Delivery e entregadores","Estoque com receitas e CMV","Business Intelligence","IA: previsões e insights","Até 10 usuários","Integrações (WhatsApp, iFood)"]'::jsonb,
 '{"units":2,"users":10,"products":-1,"orders_month":-1,"ai_actions":2000}'::jsonb),
('business','Business','Multi-unidade para redes em expansão',397,3970,false,3,
 '["Tudo do Professional","Até 10 unidades","Relatórios consolidados","Permissões granulares","API e Webhooks","IA ilimitada","Suporte prioritário"]'::jsonb,
 '{"units":10,"users":-1,"products":-1,"orders_month":-1,"ai_actions":-1}'::jsonb),
('franquia','Franquias','Para franqueadoras gerenciarem a rede',697,6970,false,4,
 '["Tudo do Business","Gestão de franquias e royalties","Padronização de cardápio","Ranking de unidades","Onboarding de franqueados","Painel do franqueador"]'::jsonb,
 '{"units":-1,"users":-1,"products":-1,"orders_month":-1,"ai_actions":-1}'::jsonb),
('enterprise','Enterprise','Solução sob medida com SLA',0,0,false,5,
 '["Tudo das Franquias","SLA dedicado","Data residency","Gerente de conta","Integrações customizadas","Segurança avançada"]'::jsonb,
 '{"units":-1,"users":-1,"products":-1,"orders_month":-1,"ai_actions":-1}'::jsonb)
on conflict (slug) do update set name=excluded.name, description=excluded.description,
  price_monthly=excluded.price_monthly, price_yearly=excluded.price_yearly, features=excluded.features,
  limits=excluded.limits, is_featured=excluded.is_featured, sort_order=excluded.sort_order, updated_at=now();

insert into public.app_settings (key,value) values
('branding','{"name":"Côra","primary":"#A4633A","logo":"☕"}'::jsonb),
('billing','{"trial_days":14,"refund_days":7,"currency":"BRL"}'::jsonb),
('ai','{"default_model":"claude-haiku-4-5","embedding_dim":1536}'::jsonb)
on conflict (key) do nothing;

insert into public.feature_flags (key,description,is_enabled) values
('delivery','Módulo de delivery',true),
('kds','Kitchen Display System',true),
('ai_forecast','Previsões de vendas com IA',true),
('loyalty','Programa de fidelidade e cashback',true),
('multi_unit','Multi-unidade e franquias',true)
on conflict (key) do nothing;

-- ============================================================================
-- FIM DO ESQUEMA
-- ============================================================================
