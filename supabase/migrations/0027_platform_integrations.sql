-- Per-user encrypted credentials for optional Supabase and Vercel integrations.
create table if not exists public.platform_integrations (
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('supabase', 'vercel')),
  encrypted_key text not null,
  iv text not null,
  auth_tag text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, provider)
);
alter table public.platform_integrations enable row level security;
drop policy if exists "Users manage own platform integrations" on public.platform_integrations;
create policy "Users manage own platform integrations" on public.platform_integrations
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.platform_integrations to authenticated;
