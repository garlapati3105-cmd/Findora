alter table public.campus_item_reports
  add column if not exists owner_id uuid references auth.users(id) on delete set null;

create index if not exists reports_owner_idx on public.campus_item_reports(owner_id);
