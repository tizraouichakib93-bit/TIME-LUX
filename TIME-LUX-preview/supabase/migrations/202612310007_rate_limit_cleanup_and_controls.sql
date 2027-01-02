-- TIME LUX: rate-limit table TTL cleanup & hygiene index.
-- Apply after migration 202612290006_order_rate_limit.sql.
begin;

create index if not exists idx_order_rate_limits_window_started
  on public.order_rate_limits (window_started_at);

create or replace function public.consume_order_rate_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
set statement_timeout = '2s'
set lock_timeout = '1s'
as $function$
declare
  v_count integer;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then
    raise exception using errcode='22023', message='Invalid rate limit key';
  end if;

  -- Opportunistic bounded purge of stale rows (> 24 hours) to keep the table lean.
  delete from public.order_rate_limits
  where ip_hash in (
    select ip_hash from public.order_rate_limits
    where window_started_at < now() - interval '24 hours'
    limit 200
  );

  insert into public.order_rate_limits(ip_hash, window_started_at, request_count, updated_at)
  values (p_ip_hash, now(), 1, now())
  on conflict (ip_hash) do update
  set window_started_at = case
        when public.order_rate_limits.window_started_at < now() - interval '15 minutes' then now()
        else public.order_rate_limits.window_started_at end,
      request_count = case
        when public.order_rate_limits.window_started_at < now() - interval '15 minutes' then 1
        else least(6, public.order_rate_limits.request_count + 1) end,
      updated_at = now()
  returning request_count into v_count;

  return v_count <= 5;
end;
$function$;

revoke all on function public.consume_order_rate_limit(text) from public, anon, authenticated;
grant execute on function public.consume_order_rate_limit(text) to service_role;

commit;
