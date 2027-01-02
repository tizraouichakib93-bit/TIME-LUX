-- TIME LUX: close the anonymous order-creation path.
-- Apply after 202612290004_security_hardening.sql.
-- Orders must be created by the server-side Edge Function only.
begin;
revoke all on function public.place_order(jsonb,jsonb) from public;
revoke all on function public.place_order(jsonb,jsonb) from anon, authenticated;
grant execute on function public.place_order(jsonb,jsonb) to service_role;
commit;
