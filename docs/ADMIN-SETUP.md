# TIME LUX administrator setup

This uses the existing Supabase project and Auth service. There is no public sign-up,
no second authentication system, and no service-role key in the browser.

1. In Supabase Dashboard → Project Settings → API, copy the public **anon/publishable**
   key into `anonKey` in root `supabase-config.js`. Never use a service_role/secret key.
2. Apply `supabase/migrations/202701020008_admin_auth.sql` after the previous migrations.
3. In Supabase Dashboard → Authentication → Users, create the administrator account
   with a unique email and strong password. Confirm it if required by the project's
   email settings. Copy that user's UUID.
4. Run this one-time SQL in Supabase SQL Editor, replacing the placeholder with the UUID:

```sql
insert into public.admin_users (user_id)
values ('REPLACE-WITH-AUTH-USER-UUID'::uuid)
on conflict (user_id) do nothing;
```

Only UUIDs explicitly inserted into `admin_users` receive administrator access.
The admin panel can read orders and order items; it cannot modify them. PostgreSQL RLS,
not UI visibility, enforces access. Browser sessions are tab-scoped in sessionStorage.

The repository change cannot create the Auth account or configure the project key:
those operations require the project owner's Supabase Dashboard access. Complete steps
1–4 before expecting the administrator login to work.
