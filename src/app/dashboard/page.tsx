import Link from "next/link";
import { Suspense } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DashboardOverviewClient } from "@/components/dashboard/DashboardOverviewClient";
import { getSupabaseReadiness } from "@/lib/supabase/config";
import { getLiveDashboardData } from "@/lib/supabase/queries";

export default async function DashboardPage() {
  const readiness = getSupabaseReadiness();

  return (
    <DashboardShell
      supabaseConfigured={readiness.configured}
      title="Campus Operations Overview"
      subtitle="Aurora University × NIAT Lost & Found Command Center"
      headerAction={
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/report-lost"
            className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 sm:text-sm"
          >
            Report Lost
          </Link>
          <Link
            href="/dashboard/report-found"
            className="hidden rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:inline-flex sm:text-sm"
          >
            Report Found
          </Link>
        </div>
      }
    >
      <Suspense fallback={<DashboardOverviewClient supabaseConfigured={readiness.configured} liveData={null} />}>
        <LiveDashboardOverview supabaseConfigured={readiness.configured} />
      </Suspense>
    </DashboardShell>
  );
}

async function LiveDashboardOverview({ supabaseConfigured }: { supabaseConfigured: boolean }) {
  const liveData = supabaseConfigured ? await getLiveDashboardData() : null;
  return <DashboardOverviewClient supabaseConfigured={supabaseConfigured} liveData={liveData} />;
}
