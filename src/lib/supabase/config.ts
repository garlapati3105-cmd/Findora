export interface SupabaseReadiness {
  configured: boolean;
  urlPresent: boolean;
  anonKeyPresent: boolean;
  serverKeyPresent: boolean;
  mode: "supabase" | "demo";
}

export const SUPABASE_TABLES = {
  reports: "campus_item_reports",
  matches: "smart_matches",
  claims: "ownership_claims",
  notifications: "campus_notifications",
  agentEvents: "agent_workflow_events",
} as const;

export const SUPABASE_BUCKETS = {
  itemImages: "campus-item-images",
} as const;

export function getSupabaseReadiness(): SupabaseReadiness {
  const urlPresent = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim());
  const anonKeyPresent = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim());
  const serverKeyPresent = Boolean((process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY)?.trim());
  const configured = urlPresent && anonKeyPresent && serverKeyPresent;

  return {
    configured,
    urlPresent,
    anonKeyPresent,
    serverKeyPresent,
    mode: configured ? "supabase" : "demo",
  };
}
