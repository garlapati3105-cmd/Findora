import { Suspense } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataSourceBadge, ReportStatusBadge, ReportTypeBadge, VerificationStatusBadge } from "@/components/ui/Badge";
import { getSupabaseReadiness } from "@/lib/supabase/config";
import { getLiveClaims } from "@/lib/supabase/workflow-queries";
import { getLiveDashboardData } from "@/lib/supabase/queries";
import { formatCampusDateTime } from "@/lib/dashboard-service";
import { DEMO_CLAIMS } from "@/lib/demo-data";
import { AdminActions } from "@/components/admin/AdminActions";

export default function AdminDashboardPage() {
  const readiness = getSupabaseReadiness();
  return <DashboardShell supabaseConfigured={readiness.configured} title="Admin & Security Desk" subtitle="Review reports, claims and authorized recovery handovers"><Suspense fallback={<div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading operational data…</div>}><AdminContent configured={readiness.configured} /></Suspense></DashboardShell>;
}

async function AdminContent({ configured }: { configured: boolean }) {
  if (!configured) return <div className="space-y-6"><div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">Demo mode is active. Administrator actions require Supabase and authenticated admin provisioning.</div><Claims claims={DEMO_CLAIMS} live={false} /></div>;
  const data = await Promise.all([getLiveDashboardData(), getLiveClaims()]).catch(() => null);
  if (!data) return <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">Live administrator data could not be loaded.</div>;
  const [dashboard, claims] = data;
  return <div className="space-y-6"><Card><CardHeader title="Report Management Queue" description="Live Supabase report records" /><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead><tr className="border-b border-slate-100 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500"><th className="px-6 py-3">Item</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Origin</th><th className="px-6 py-3 text-right">Created</th></tr></thead><tbody className="divide-y divide-slate-100">{(dashboard?.reports ?? []).map((report) => <tr key={report.id}><td className="px-6 py-3.5"><div className="font-medium text-slate-900">{report.title}</div><div className="text-xs text-slate-500">{report.location}</div></td><td className="px-4 py-3.5"><ReportTypeBadge type={report.type} /></td><td className="px-4 py-3.5"><ReportStatusBadge status={report.status} /></td><td className="px-4 py-3.5"><DataSourceBadge source={report.source} /></td><td className="px-6 py-3.5 text-right text-xs text-slate-500">{formatCampusDateTime(report.createdAt)}</td></tr>)}</tbody></table>{!dashboard?.reports.length ? <p className="p-8 text-center text-sm text-slate-500">No live reports yet.</p> : null}</div></Card><Claims claims={claims} live /></div>;
}

function Claims({ claims, live }: { claims: typeof DEMO_CLAIMS; live: boolean }) { return <Card><CardHeader title="Claims & Recovery Handover" description={live ? "Live ownership claims requiring authorized review" : "Demo claims"} /><div className="divide-y divide-slate-100">{claims.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No claims currently require review.</p> : claims.map((claim) => <div key={claim.id} className="flex flex-col justify-between gap-4 px-6 py-4 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold text-slate-900">{claim.itemTitle}</p><p className="text-xs text-slate-500">Claimant: {claim.claimantName} • {claim.progressPercent}% verified</p></div><div className="flex flex-wrap items-center gap-2"><VerificationStatusBadge status={claim.status} /><DataSourceBadge source={claim.source} />{live ? <AdminActions claimId={claim.id} status={claim.status} /> : null}</div></div>)}</div></Card>; }
