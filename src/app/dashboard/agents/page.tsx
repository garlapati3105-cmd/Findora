import { Bot } from "lucide-react";
import { Suspense } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardHeader } from "@/components/ui/Card";
import { AgentStatusBadge, DataSourceBadge } from "@/components/ui/Badge";
import { DEMO_AGENT_EVENTS } from "@/lib/demo-data";
import { formatCampusDateTime } from "@/lib/dashboard-service";
import { getSupabaseReadiness } from "@/lib/supabase/config";
import { getLiveAgentEvents } from "@/lib/supabase/workflow-queries";

export default function AgentsPage() {
  const readiness = getSupabaseReadiness();

  return (
    <DashboardShell
      supabaseConfigured={readiness.configured}
      title="Agent Activity"
      subtitle="Execution status of specialized intake, matching, verification, and dispatch agents"
    >
      <Suspense fallback={<Card><CardHeader title="Multi-Agent Pipeline Log" description="Loading genuine workflow events…" /></Card>}>
        <LiveAgents configured={readiness.configured} />
      </Suspense>
    </DashboardShell>
  );
}

async function LiveAgents({ configured }: { configured: boolean }) {
  const events = configured ? await getLiveAgentEvents() : DEMO_AGENT_EVENTS;
  if (!events.length) return <Card><CardHeader title="Multi-Agent Pipeline Log" description="No agent executions have been recorded yet." /></Card>;
  return <Card>
        <CardHeader
          title="Multi-Agent Pipeline Log"
          description="Distinguishes completed, running, failed, and standby workflow events"
        />
        <div className="divide-y divide-slate-100">
          {events.map((event) => (
            <div
              key={event.id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {event.agentName}
                    </h3>
                    <AgentStatusBadge status={event.status} />
                    <DataSourceBadge source={event.source} />
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    {event.agentRole}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-700">
                    {event.taskSummary}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-left font-mono text-xs text-slate-500 sm:text-right">
                <div>Started: {formatCampusDateTime(event.startedAt)}</div>
                {event.durationMs ? (
                  <div className="mt-0.5 text-emerald-700">
                    Duration: {(event.durationMs / 1000).toFixed(2)}s
                  </div>
                ) : (
                  <div className="mt-0.5 text-slate-400">Standby</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>;
}
