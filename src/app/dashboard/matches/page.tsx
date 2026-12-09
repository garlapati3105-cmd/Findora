import Link from "next/link";
import { Suspense } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataSourceBadge, MatchStatusBadge } from "@/components/ui/Badge";
import { DEMO_MATCHES } from "@/lib/demo-data";
import { formatCampusDateTime } from "@/lib/dashboard-service";
import { getSupabaseReadiness } from "@/lib/supabase/config";
import { getLiveMatches } from "@/lib/supabase/workflow-queries";
import type { SmartMatch } from "@/types/campusfind";
import { ClaimStartButton } from "@/components/verification/ClaimStartButton";

export default function SmartMatchesPage() {
  const readiness = getSupabaseReadiness();

  return (
    <DashboardShell
      supabaseConfigured={readiness.configured}
      title="Smart Matches"
      subtitle="Explainable lost-and-found candidate pairs scored by the matching agent"
    >
      <Suspense fallback={<MatchesState label="Loading live matches…" />}>
        <MatchesContent configured={readiness.configured} />
      </Suspense>
    </DashboardShell>
  );
}

async function MatchesContent({ configured }: { configured: boolean }) {
  if (!configured) return <MatchesList matches={DEMO_MATCHES} notice="Demo mode: these are illustrative seed records." />;
  let matches: SmartMatch[];
  try { matches = await getLiveMatches(); } catch { return <MatchesState label="Live matches could not be loaded. Check the database connection." error />; }
  return matches.length ? <MatchesList matches={matches} /> : <MatchesState label="No live matches yet. Submit both a lost and found report to start matching." />;
}

function MatchesState({ label, error = false }: { label: string; error?: boolean }) {
  return <div className={`rounded-2xl border p-8 text-center text-sm ${error ? "border-rose-200 bg-rose-50 text-rose-800" : "border-slate-200 bg-white text-slate-500"}`}>{label}</div>;
}

function MatchesList({ matches, notice }: { matches: SmartMatch[]; notice?: string }) {
  return <div className="space-y-4">{notice ? <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs text-indigo-900">{notice}</div> : null}{matches.map((match) => (
          <Card key={match.id}>
            <CardHeader
              title={`${match.lostItemTitle} ↔ ${match.foundItemTitle}`}
              description={`Match ID: ${match.id} • Generated ${formatCampusDateTime(match.createdAt)}`}
              action={
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    Match Score {match.confidenceScore}
                  </span>
                  <MatchStatusBadge status={match.status} />
                  <DataSourceBadge source={match.source} />
                </div>
              }
            />

            <div className="grid gap-4 p-6 md:grid-cols-3">
              {match.evidence.map((ev) => (
                <div
                  key={ev.signal}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">
                      {ev.signal}
                    </span>
                    <span className="font-mono text-xs font-semibold text-indigo-600">
                      {ev.weight}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {ev.detail}
                  </p>
                </div>
              ))}
            </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-3.5 text-xs text-slate-500">
              <span>
                Reports: <code className="font-mono">{match.lostReportId}</code> &{" "}
                <code className="font-mono">{match.foundReportId}</code>
              </span>
              {match.source === "supabase" ? <ClaimStartButton matchId={match.id} /> : <Link href="/dashboard/verification" className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700">Open Ownership Verification <ArrowRight className="h-3.5 w-3.5" /></Link>}
            </div>
          </Card>
        ))}</div>;
}
