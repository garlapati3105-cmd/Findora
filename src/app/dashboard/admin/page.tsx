"use client";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader } from "@/components/ui/Card";
import {
  DataSourceBadge,
  ReportStatusBadge,
  ReportTypeBadge,
  VerificationStatusBadge,
} from "@/components/ui/Badge";
import { DEMO_CLAIMS } from "@/lib/demo-data";
import { formatCampusDateTime } from "@/lib/dashboard-service";
import { useCampusReports } from "@/lib/local-store";

export default function AdminDashboardPage() {
  const { reports, localCount, clearLocalReports } = useCampusReports();

  return (
    <DashboardShell
      supabaseConfigured={false}
      title="Admin & Security Desk"
      subtitle="Manage campus reports, ownership claims, and recovery handovers"
      headerAction={
        localCount > 0 ? (
          <button
            type="button"
            onClick={clearLocalReports}
            className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            Clear Local Session ({localCount})
          </button>
        ) : undefined
      }
    >
      <div className="space-y-6">
        <Card>
          <CardHeader
            title="Report Management Queue"
            description="All lost & found filings across demo seed and local session"
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-medium uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-3">Item</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Origin</th>
                  <th className="px-6 py-3 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <div className="font-medium text-slate-900">{r.title}</div>
                      <div className="text-xs text-slate-500">{r.location}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <ReportTypeBadge type={r.type} />
                    </td>
                    <td className="px-4 py-3.5">
                      <ReportStatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <DataSourceBadge source={r.source} />
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs text-slate-500">
                      {formatCampusDateTime(r.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Claims & Recovery Handover"
            description="Active ownership verification reviews"
          />
          <div className="divide-y divide-slate-100">
            {DEMO_CLAIMS.map((claim) => (
              <div
                key={claim.id}
                className="flex flex-col justify-between gap-3 px-6 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {claim.itemTitle}
                  </p>
                  <p className="text-xs text-slate-500">
                    Claimant: {claim.claimantName} • {claim.progressPercent}% verified
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <VerificationStatusBadge status={claim.status} />
                  <DataSourceBadge source={claim.source} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
