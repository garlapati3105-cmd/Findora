alter table public.ownership_claims
  add column if not exists answer_state jsonb not null default '{}'::jsonb,
  add column if not exists review_reason text,
  add column if not exists reviewed_at timestamptz,
  add column if not exists recovered_at timestamptz,
  add column if not exists recovery_notes text;

alter table public.campus_notifications
  add column if not exists claim_id uuid references public.ownership_claims(id) on delete set null,
  add column if not exists match_id uuid references public.smart_matches(id) on delete set null;

create index if not exists claims_status_idx on public.ownership_claims(status, updated_at desc);
create index if not exists notifications_read_created_idx on public.campus_notifications(read, created_at desc);
