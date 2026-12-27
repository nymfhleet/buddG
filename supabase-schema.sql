-- BuddG v2.7.0 — Cross-Platform Offline-First Sync Schema (Supabase)
-- Paste & run this once inside your Supabase Dashboard -> SQL Editor.

create table if not exists public.buddg_user_records (
  user_id uuid not null references auth.users(id) on delete cascade,
  record_key text not null,
  record_type text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at bigint not null,
  deleted_at bigint,
  primary key (user_id, record_key)
);

create index if not exists idx_buddg_records_user_updated
  on public.buddg_user_records (user_id, updated_at desc);

alter table public.buddg_user_records enable row level security;

drop policy if exists "Users manage own BuddG records" on public.buddg_user_records;
create policy "Users manage own BuddG records"
  on public.buddg_user_records
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
