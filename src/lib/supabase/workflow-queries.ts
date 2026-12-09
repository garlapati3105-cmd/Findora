import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/server";
import { getSupabaseReadiness } from "@/lib/supabase/config";
import type { AgentWorkflowEvent, CampusNotification, DataSourceOrigin, OwnershipClaim, SmartMatch, VerificationQuestion } from "@/types/campusfind";

function ready() {
  return getSupabaseReadiness().configured;
}

export async function getLiveMatches(): Promise<SmartMatch[]> {
  if (!ready()) return [];
  const { data, error } = await getSupabaseAdmin().from("smart_matches").select("*, lost:campus_item_reports!smart_matches_lost_report_id_fkey!inner(title), found:campus_item_reports!smart_matches_found_report_id_fkey!inner(title)").order("created_at", { ascending: false }).limit(100);
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: String(row.id), lostReportId: String(row.lost_report_id), foundReportId: String(row.found_report_id), lostItemTitle: String((row.lost as { title?: string }).title ?? "Lost item"), foundItemTitle: String((row.found as { title?: string }).title ?? "Found item"), confidenceScore: Number(row.confidence_score), status: row.status, evidence: row.evidence ?? [], createdAt: String(row.created_at), source: "supabase" as const }));
}

export async function getLiveAgentEvents(): Promise<AgentWorkflowEvent[]> {
  if (!ready()) return [];
  const { data, error } = await getSupabaseAdmin().from("agent_workflow_events").select("*").order("started_at", { ascending: false }).limit(100);
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: String(row.id), agentName: String(row.agent_name), agentRole: String(row.agent_role), status: row.status, taskSummary: String(row.task_summary), startedAt: String(row.started_at), completedAt: row.completed_at ?? undefined, durationMs: row.duration_ms ?? undefined, errorMessage: row.error_message ?? undefined, source: "supabase" as const }));
}

export async function getLiveNotifications(): Promise<CampusNotification[]> {
  if (!ready()) return [];
  const { data, error } = await getSupabaseAdmin().from("campus_notifications").select("*").order("created_at", { ascending: false }).limit(100);
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: String(row.id), kind: row.kind, title: String(row.title), message: String(row.message), createdAt: String(row.created_at), read: Boolean(row.read), href: row.href ?? undefined, source: "supabase" as const }));
}

export async function getLiveClaims(): Promise<OwnershipClaim[]> {
  if (!ready()) return [];
  const { data, error } = await getSupabaseAdmin().from("ownership_claims").select("*, match:smart_matches!inner(lost:campus_item_reports!smart_matches_lost_report_id_fkey(title), found:campus_item_reports!smart_matches_found_report_id_fkey(title))").order("updated_at", { ascending: false }).limit(100);
  if (error) throw error;
  return (data ?? []).map((row) => ({ id: String(row.id), matchId: String(row.match_id), itemTitle: String((row.match?.lost as { title?: string })?.title ?? "Ownership claim"), claimantName: String(row.claimant_name), status: row.status, progressPercent: Number(row.progress_percent), questions: (row.questions ?? []) as VerificationQuestion[], updatedAt: String(row.updated_at), source: "supabase" as DataSourceOrigin }));
}
