-- Atomic per-IP order abuse limiter. Apply after migration 005.
begin;
create table if not exists public.order_rate_limits (
  ip_hash text primary key check (ip_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count between 1 and 1000),
  updated_at timestamptz not null default now()
);
alter table public.order_rate_limits enable row level security;
revoke all on table public.order_rate_limits from public, anon, authenticated;
revoke all on table public.order_rate_limits from service_role;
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
