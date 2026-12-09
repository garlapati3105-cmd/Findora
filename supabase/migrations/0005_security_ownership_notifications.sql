alter table public.ownership_claims
  add column if not exists claimant_id uuid references auth.users(id) on delete set null;

alter table public.campus_notifications
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

create index if not exists claims_claimant_idx on public.ownership_claims(claimant_id, updated_at desc);
create index if not exists notifications_user_read_idx on public.campus_notifications(user_id, read, created_at desc);

alter table public.ownership_claims enable row level security;
alter table public.campus_notifications enable row level security;

drop policy if exists "Users can read own notifications" on public.campus_notifications;
create policy "Users can read own notifications" on public.campus_notifications
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "Users can update own notifications" on public.campus_notifications;
create policy "Users can update own notifications" on public.campus_notifications
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
