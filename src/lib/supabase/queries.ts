import "server-only";

import { getSupabaseAdmin } from "@/lib/supabase/server";
import { getSupabaseReadiness } from "@/lib/supabase/config";
import type { CampusItemReport, ItemCategory, MatchEvidence, MatchStatus, ReportStatus, ReportType, SmartMatch } from "@/types/campusfind";

export interface LiveDashboardData {
  reports: CampusItemReport[];
  matches: SmartMatch[];
}

export async function getLiveDashboardData(): Promise<LiveDashboardData | null> {
  if (!getSupabaseReadiness().configured || !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) return null;
  const supabase = getSupabaseAdmin();
  const [reportsResult, matchesResult] = await Promise.all([
    supabase.from("campus_item_reports").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("smart_matches").select("*, lost:campus_item_reports!smart_matches_lost_report_id_fkey!inner(title), found:campus_item_reports!smart_matches_found_report_id_fkey!inner(title)").order("created_at", { ascending: false }).limit(100),
  ]);
  if (reportsResult.error) throw reportsResult.error;
  if (matchesResult.error) throw matchesResult.error;
  const reports = (reportsResult.data ?? []).map((row) => ({ id: String(row.id), type: row.type as ReportType, title: String(row.title), category: row.category as ItemCategory, description: String(row.description), location: String(row.location), occurredAt: String(row.occurred_at), createdAt: String(row.created_at), status: row.status as ReportStatus, imageUrl: row.image_url ?? undefined, imagePath: row.image_path ?? undefined, visionAttributes: row.vision_attributes ?? undefined, privateClueSummary: "Private details protected", reporterLabel: String(row.reporter_label), source: "supabase" as const }));
  const matches = (matchesResult.data ?? []).map((row) => ({ id: String(row.id), lostReportId: String(row.lost_report_id), foundReportId: String(row.found_report_id), lostItemTitle: String((row.lost as { title?: string }).title ?? "Lost item"), foundItemTitle: String((row.found as { title?: string }).title ?? "Found item"), confidenceScore: Number(row.confidence_score), status: row.status as MatchStatus, evidence: (row.evidence ?? []) as MatchEvidence[], createdAt: String(row.created_at), source: "supabase" as const }));
  return { reports, matches };
}
