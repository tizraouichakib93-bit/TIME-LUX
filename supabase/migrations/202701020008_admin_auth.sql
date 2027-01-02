-- TIME LUX administrator access: apply after migration 202612310007.
-- Add only a manually provisioned Supabase Auth user to admin_users.
begin;
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on table public.admin_users from public, anon, authenticated;
grant select on table public.admin_users to authenticated;
create or replace function public.is_timelux_admin(p_user_id uuid default auth.uid())
returns boolean language sql stable security definer
set search_path = pg_catalog, public
as $function$
  select exists(select 1 from public.admin_users where user_id=p_user_id and p_user_id=auth.uid());
$function$;
revoke all on function public.is_timelux_admin(uuid) from public, anon;
grant execute on function public.is_timelux_admin(uuid) to authenticated;
drop policy if exists "Admins can verify own membership" on public.admin_users;
create policy "Admins can verify own membership" on public.admin_users for select to authenticated
using (user_id=(select auth.uid()));
drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders" on public.orders for select to authenticated
using ((select public.is_timelux_admin((select auth.uid()))));
drop policy if exists "Admins can read order items" on public.order_items;
create policy "Admins can read order items" on public.order_items for select to authenticated
using ((select public.is_timelux_admin((select auth.uid()))));
revoke all on table public.orders,public.order_items from anon,authenticated;
grant select on table public.orders,public.order_items to authenticated;
commit;
