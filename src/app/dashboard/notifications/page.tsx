import Link from "next/link";
import { Bell, CheckCircle2, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataSourceBadge } from "@/components/ui/Badge";
import { DEMO_NOTIFICATIONS } from "@/lib/demo-data";
import { formatCampusDateTime } from "@/lib/dashboard-service";
import { getSupabaseReadiness } from "@/lib/supabase/config";

export default function NotificationsPage() {
  const readiness = getSupabaseReadiness();

  return (
    <DashboardShell
      supabaseConfigured={readiness.configured}
      title="Notifications"
      subtitle="Potential matches, claim updates, and recovery alerts"
    >
      <Card>
        <CardHeader
          title="Campus Alert Feed"
          description="Real-time alerts activate once Supabase Realtime is connected"
        />
        <div className="divide-y divide-slate-100">
          {DEMO_NOTIFICATIONS.map((notif) => {
            const Icon =
              notif.kind === "match"
                ? Sparkles
                : notif.kind === "claim"
                ? ShieldCheck
                : notif.kind === "recovery"
                ? CheckCircle2
                : Bell;

            return (
              <div
                key={notif.id}
                className={`flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center ${
                  notif.read ? "bg-white" : "bg-indigo-50/30"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {notif.title}
                      </p>
                      <DataSourceBadge source={notif.source} />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {notif.message}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatCampusDateTime(notif.createdAt)}
                    </p>
                  </div>
                </div>

                {notif.href ? (
                  <Link
                    href={notif.href}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                  >
                    Inspect
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : null}
              </div>
            );
          })}
        </div>
      </Card>
    </DashboardShell>
  );
}
