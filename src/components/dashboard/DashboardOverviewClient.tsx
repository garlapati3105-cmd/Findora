"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Info,
  PackageCheck,
  SearchX,
  Sparkles,
} from "lucide-react";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { RecentReportsTable } from "@/components/dashboard/RecentReportsTable";
import { RecentMatchesPanel } from "@/components/dashboard/RecentMatchesPanel";
import { AgentStatusStrip } from "@/components/dashboard/AgentStatusStrip";
import { computeDashboardMetrics } from "@/lib/dashboard-service";
import { DEMO_AGENT_EVENTS, DEMO_MATCHES } from "@/lib/demo-data";
import { useCampusReports } from "@/lib/local-store";
import type { LiveDashboardData } from "@/lib/supabase/queries";

export function DashboardOverviewClient({
  supabaseConfigured,
  liveData,
}: {
  supabaseConfigured: boolean;
  liveData: LiveDashboardData | null;
}) {
  const { reports, localCount } = useCampusReports();
  const visibleReports = liveData?.reports ?? reports;
  const visibleMatches = liveData?.matches ?? DEMO_MATCHES;
  const metrics = computeDashboardMetrics(visibleReports, visibleMatches);

  return (
    <div className="space-y-6">
      {!supabaseConfigured || !liveData ? (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/70 px-5 py-3.5 text-sm text-indigo-950 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 sm:items-center">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 sm:mt-0" />
            <p className="text-xs leading-relaxed sm:text-sm">
              <span className="font-semibold">Demo Mode Active:</span> Displaying realistic Aurora University × NIAT seed records
              {localCount > 0
                ? ` plus ${localCount} local session report(s)`
                : ""}
              . Connect Supabase in Phase 2 for live persistence.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/dashboard/report-lost"
              className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              + Report Lost
            </Link>
            <Link
              href="/dashboard/report-found"
              className="rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-medium text-indigo-900 hover:bg-indigo-50"
            >
              + Report Found
            </Link>
          </div>
        </div>
      ) : null}

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Total Lost Reports"
          value={metrics.totalLost}
          hint="Active & resolved lost item filings"
          icon={SearchX}
          accentClass="bg-rose-50 text-rose-600"
        />
        <MetricCard
          label="Total Found Reports"
          value={metrics.totalFound}
          hint="Items logged at campus desks & labs"
          icon={PackageCheck}
          accentClass="bg-sky-50 text-sky-600"
        />
        <MetricCard
          label="Potential Matches"
          value={metrics.potentialMatches}
          hint="Candidate pairs scored by matching agent"
          icon={Sparkles}
          accentClass="bg-indigo-50 text-indigo-600"
        />
        <MetricCard
          label="Successfully Recovered"
          value={metrics.recoveredItems}
          hint={`${metrics.recoveryRatePercent}% lost-item recovery rate (Demo)`}
          icon={CheckCircle2}
          accentClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Main Content Split */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
        <RecentReportsTable reports={visibleReports} />
        </div>
        <div className="xl:col-span-4">
          <RecentMatchesPanel matches={visibleMatches} />
        </div>
      </div>

      {/* Multi-Agent Status */}
      <AgentStatusStrip events={DEMO_AGENT_EVENTS} />
    </div>
  );
}
