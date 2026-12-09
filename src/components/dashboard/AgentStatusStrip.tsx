import Link from "next/link";
import { Bot, ArrowRight } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { AgentStatusBadge, DataSourceBadge } from "@/components/ui/Badge";
import type { AgentWorkflowEvent } from "@/types/campusfind";

export function AgentStatusStrip({ events }: { events: AgentWorkflowEvent[] }) {
  return (
    <Card>
      <CardHeader
        title="Multi-Agent Workflow Status"
        description="Coordinated intake, matching, verification, and dispatch agents"
        action={
          <Link
            href="/dashboard/agents"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900"
          >
            Inspect timeline
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />
      <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4">
        {events.map((event) => (
          <div
            key={event.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 ring-1 ring-slate-200">
                  <Bot className="h-4 w-4" />
                </div>
                <AgentStatusBadge status={event.status} />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                {event.agentName}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {event.taskSummary}
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2.5">
              <DataSourceBadge source={event.source} />
              {event.durationMs ? (
                <span className="font-mono text-[11px] text-slate-500">
                  {(event.durationMs / 1000).toFixed(1)}s
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">Standby</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
