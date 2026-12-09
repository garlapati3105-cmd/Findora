create table if not exists public.recovery_handovers (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null unique references public.ownership_claims(id) on delete restrict,
  match_id uuid not null references public.smart_matches(id) on delete restrict,
  administrator_id uuid references auth.users(id) on delete set null,
  handover_location text not null,
  recipient_name text not null,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.recovery_handovers enable row level security;
create index if not exists recovery_handovers_created_idx on public.recovery_handovers(created_at desc);
