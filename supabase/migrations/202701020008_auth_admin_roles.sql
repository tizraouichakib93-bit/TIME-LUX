-- TIME LUX: authenticated accounts and a database-enforced administrator role.
-- Apply after 202612310007_rate_limit_cleanup_and_controls.sql.
begin;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
revoke all on table public.admin_users from public, anon, authenticated;
grant select on table public.admin_users to authenticated;
drop policy if exists "Users can read their own admin membership" on public.admin_users;
create policy "Users can read their own admin membership"
  on public.admin_users for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.is_time_lux_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, auth
as $function$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$function$;
revoke all on function public.is_time_lux_admin() from public, anon;
grant execute on function public.is_time_lux_admin() to authenticated;

-- Admin access is granted only by inserting a verified auth.users UUID into admin_users.
drop policy if exists "Admins can read customer orders" on public.orders;
create policy "Admins can read customer orders"
  on public.orders for select to authenticated
  using ((select public.is_time_lux_admin()));

drop policy if exists "Admins can update order status" on public.orders;
create policy "Admins can update order status"
  on public.orders for update to authenticated
  using ((select public.is_time_lux_admin()))
  with check ((select public.is_time_lux_admin()));

drop policy if exists "Admins can read order items" on public.order_items;
create policy "Admins can read order items"
  on public.order_items for select to authenticated
  using ((select public.is_time_lux_admin()));

grant select on public.orders, public.order_items to authenticated;
grant update (status) on public.orders to authenticated;

commit;

-- Provisioning is deliberately not automatic and contains no credentials:
-- 1. Create/confirm the administrator account through Supabase Auth.
-- 2. In the SQL editor, insert the UUID belonging to that exact account:
--    insert into public.admin_users (user_id)
--    select id from auth.users where lower(email) = lower('ADMIN_EMAIL_HERE');
-- 3. Confirm exactly one row was inserted. Never grant admin based on user_metadata.
