-- ============================================================================
-- Côra · Café SaaS — Cron Jobs (pg_cron). Prefixo: cora_
-- ============================================================================
create extension if not exists pg_cron;

create or replace function public._log_cron(p_job text, p_detail text default null, p_status text default 'ok')
returns void language sql as $$
  insert into public.cron_run_log (job, status, detail) values (p_job, p_status, p_detail);
$$;

-- Trial sweep: expira trials vencidos → free + notifica 1 dia antes
create or replace function public.cron_trial_sweep()
returns void language plpgsql security definer set search_path = public as $$
declare n int; begin
  update public.subscriptions set status = 'free', plan_slug = 'free', updated_at = now()
    where status = 'trialing' and trial_ends_at < now();
  get diagnostics n = row_count;
  update public.companies c set plan = 'free'
    where c.trial_ends_at < now()
      and not exists (select 1 from public.subscriptions s where s.company_id = c.id and s.status = 'active');
  insert into public.notifications (user_id, company_id, type, title, body, link)
  select c.owner_id, c.id, 'trial', 'Seu teste termina amanhã', 'Assine para manter delivery, BI e IA avançada.', '/app/billing'
  from public.companies c
  where c.trial_ends_at between now() and now() + interval '1 day'
    and not exists (select 1 from public.notifications n where n.company_id = c.id and n.type = 'trial' and n.created_at > now() - interval '2 days');
  perform public._log_cron('trial_sweep', format('trials expirados: %s', n));
end; $$;

-- Fechamento diário: snapshot de métricas em app_settings
create or replace function public.cron_daily_metrics()
returns void language plpgsql security definer set search_path = public as $$
declare m jsonb; begin
  select jsonb_build_object(
    'date', current_date,
    'companies', (select count(*) from public.companies),
    'orders_today', (select count(*) from public.orders where created_at >= current_date),
    'revenue_today', (select coalesce(sum(total),0) from public.orders where created_at >= current_date and status <> 'cancelado'),
    'active_subs', (select count(*) from public.subscriptions where status = 'active'),
    'mrr', (select coalesce(sum(case when s.interval='year' then p.price_yearly/12 else p.price_monthly end),0)
            from public.subscriptions s join public.plans p on p.id = s.plan_id where s.status='active')
  ) into m;
  insert into public.app_settings (key, value) values ('metrics_daily', m) on conflict (key) do update set value = m, updated_at = now();
  perform public._log_cron('daily_metrics', m::text);
end; $$;

-- Alertas de estoque mínimo → notificações
create or replace function public.cron_stock_alerts()
returns void language plpgsql security definer set search_path = public as $$
declare n int; begin
  insert into public.notifications (user_id, company_id, type, title, body, link)
  select c.owner_id, c.id, 'stock', 'Insumos em nível mínimo',
    format('%s insumo(s) precisam de reposição.', count(*)), '/app/stock'
  from public.ingredients i join public.companies c on c.id = i.company_id
  where i.quantity <= i.min_quantity
  group by c.owner_id, c.id;
  get diagnostics n = row_count;
  perform public._log_cron('stock_alerts', format('alertas: %s', n));
end; $$;

-- Limpeza: logs e notificações antigas
create or replace function public.cron_cleanup()
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.audit_log where created_at < now() - interval '180 days';
  delete from public.notifications where is_read = true and created_at < now() - interval '60 days';
  delete from public.cron_run_log where ran_at < now() - interval '30 days';
  perform public._log_cron('cleanup', 'ok');
end; $$;

-- Reset mensal de contadores antigos
create or replace function public.cron_reset_usage()
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.usage_counters where period < to_char(now() - interval '3 months', 'YYYY-MM');
  perform public._log_cron('reset_usage', 'ok');
end; $$;

-- Agendamento (idempotente)
do $$ declare j record; begin
  for j in select jobname from cron.job where jobname like 'cora_%' loop perform cron.unschedule(j.jobname); end loop;
end $$;
select cron.schedule('cora_trial_sweep',   '0 * * * *',  $$select public.cron_trial_sweep();$$);
select cron.schedule('cora_daily_metrics', '5 0 * * *',  $$select public.cron_daily_metrics();$$);
select cron.schedule('cora_stock_alerts',  '0 8 * * *',  $$select public.cron_stock_alerts();$$);
select cron.schedule('cora_cleanup',       '0 3 * * *',  $$select public.cron_cleanup();$$);
select cron.schedule('cora_reset_usage',   '0 4 1 * *',  $$select public.cron_reset_usage();$$);
