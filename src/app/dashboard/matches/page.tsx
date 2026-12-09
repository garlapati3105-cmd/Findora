import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataSourceBadge, MatchStatusBadge } from "@/components/ui/Badge";
import { DEMO_MATCHES } from "@/lib/demo-data";
import { formatCampusDateTime } from "@/lib/dashboard-service";
import { getSupabaseReadiness } from "@/lib/supabase/config";

export default function SmartMatchesPage() {
  const readiness = getSupabaseReadiness();

  return (
    <DashboardShell
      supabaseConfigured={readiness.configured}
      title="Smart Matches"
      subtitle="Explainable lost-and-found candidate pairs scored by the matching agent"
    >
      <div className="space-y-4">
        {DEMO_MATCHES.map((match) => (
          <Card key={match.id}>
            <CardHeader
              title={`${match.lostItemTitle} ↔ ${match.foundItemTitle}`}
              description={`Match ID: ${match.id} • Generated ${formatCampusDateTime(match.createdAt)}`}
              action={
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    {match.confidenceScore}% Confidence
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

            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3.5 text-xs text-slate-500">
              <span>
                Reports: <code className="font-mono">{match.lostReportId}</code> &{" "}
                <code className="font-mono">{match.foundReportId}</code>
              </span>
              <Link
                href="/dashboard/verification"
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
              >
                Open Ownership Verification
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
