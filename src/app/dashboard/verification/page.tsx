import { Lock, CheckCircle2, Clock } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataSourceBadge, VerificationStatusBadge } from "@/components/ui/Badge";
import { DEMO_CLAIMS } from "@/lib/demo-data";
import { formatCampusDateTime } from "@/lib/dashboard-service";
import { getSupabaseReadiness } from "@/lib/supabase/config";
import { Suspense } from "react";
import { getLiveClaims } from "@/lib/supabase/workflow-queries";
import { VerificationClaimForm } from "@/components/verification/VerificationClaimForm";

export default function VerificationPage() {
  const readiness = getSupabaseReadiness();

  return (
    <DashboardShell
      supabaseConfigured={readiness.configured}
      title="Ownership Verification"
      subtitle="Private verification challenges protecting campus handovers"
    >
      <Suspense fallback={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading verification claims…</div>}>
        <LiveClaims configured={readiness.configured} />
      </Suspense>
    </DashboardShell>
  );
}

async function LiveClaims({ configured }: { configured: boolean }) {
  const claims = configured ? await getLiveClaims() : DEMO_CLAIMS;
  return <div className="space-y-5">{claims.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No ownership claims are currently waiting for review.</div> : claims.map((claim) => (
          <Card key={claim.id}>
            <CardHeader
              title={claim.itemTitle}
              description={`Claimant: ${claim.claimantName} • Updated ${formatCampusDateTime(claim.updatedAt)}`}
              action={
                <div className="flex items-center gap-2">
                  <VerificationStatusBadge status={claim.status} />
                  <DataSourceBadge source={claim.source} />
                </div>
              }
            />
            <div className="space-y-4 p-6">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                  <span>Verification Progress</span>
                  <span className="font-mono">{claim.progressPercent}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${claim.progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3">
                {claim.questions.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <Lock className="h-3.5 w-3.5 text-amber-600" />
                        {q.prompt}
                      </p>
                      {q.claimantAnswer ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      ) : (
                        <Clock className="h-4 w-4 shrink-0 text-amber-500" />
                      )}
                    </div>
                    <p className="mt-2 text-xs text-slate-600">{q.claimantAnswer ? "Answer submitted for review." : "Awaiting claimant response."}</p>
                  </div>
                ))}
                {configured && claim.status === "awaiting_answers" ? <VerificationClaimForm claim={claim} /> : null}
              </div>
            </div>
          </Card>
        ))}</div>;
}
