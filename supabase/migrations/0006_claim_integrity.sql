create unique index if not exists ownership_claims_active_match_claimant_idx
  on public.ownership_claims(match_id, claimant_id)
  where claimant_id is not null and status <> 'rejected';

