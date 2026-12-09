create extension if not exists pgcrypto;

create table if not exists public.campus_item_reports (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('lost', 'found')),
  title text not null check (char_length(title) between 2 and 160),
  category text not null,
  description text not null check (char_length(description) between 2 and 4000),
  location text not null,
  occurred_at timestamptz not null,
  created_at timestamptz not null default now(),
  status text not null default 'open' check (status in ('open', 'matched', 'verification_pending', 'recovered', 'archived')),
  image_path text,
  image_url text,
  vision_attributes jsonb,
  private_clue_summary text not null check (char_length(private_clue_summary) between 2 and 4000),
  reporter_label text not null default 'Campus Member'
);

create table if not exists public.smart_matches (
  id uuid primary key default gen_random_uuid(),
  lost_report_id uuid not null references public.campus_item_reports(id) on delete cascade,
  found_report_id uuid not null references public.campus_item_reports(id) on delete cascade,
  confidence_score integer not null check (confidence_score between 0 and 100),
  status text not null default 'pending_review' check (status in ('pending_review', 'verification_sent', 'verified', 'dismissed')),
  evidence jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (lost_report_id, found_report_id)
);

create table if not exists public.ownership_claims (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.smart_matches(id) on delete cascade,
  claimant_name text not null,
  status text not null default 'awaiting_answers' check (status in ('awaiting_answers', 'under_review', 'approved', 'rejected')),
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  questions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.campus_notifications (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('match', 'claim', 'recovery', 'system')),
  title text not null,
  message text not null,
  created_at timestamptz not null default now(),
  read boolean not null default false,
  href text
);

create table if not exists public.agent_workflow_events (
  id uuid primary key default gen_random_uuid(),
  agent_name text not null,
  agent_role text not null,
  status text not null check (status in ('completed', 'running', 'failed', 'idle')),
  task_summary text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  duration_ms integer,
  error_message text
);

create index if not exists reports_type_status_idx on public.campus_item_reports(type, status);
create index if not exists reports_location_time_idx on public.campus_item_reports(location, occurred_at);
create index if not exists matches_status_idx on public.smart_matches(status);
create index if not exists agent_events_started_idx on public.agent_workflow_events(started_at desc);

alter table public.campus_item_reports enable row level security;
alter table public.smart_matches enable row level security;
alter table public.ownership_claims enable row level security;
alter table public.campus_notifications enable row level security;
alter table public.agent_workflow_events enable row level security;

-- The service-role workflow owns writes and private-clue reads. There is no
-- client SELECT policy on reports, so private_clue_summary is never exposed by
-- the anon/authenticated API. Add user-scoped policies only after auth exists.

insert into storage.buckets (id, name, public)
values ('campus-item-images', 'campus-item-images', false)
on conflict (id) do nothing;
