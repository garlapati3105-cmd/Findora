import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { DataSourceBadge, MatchStatusBadge } from "@/components/ui/Badge";
import type { SmartMatch } from "@/types/campusfind";

export function RecentMatchesPanel({ matches }: { matches: SmartMatch[] }) {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Recent Match Activity"
        description="Candidate pairs with explainable evidence"
        action={
          <Link
            href="/dashboard/matches"
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="divide-y divide-slate-100">
        {matches.map((match) => (
          <div key={match.id} className="p-5 transition-colors hover:bg-slate-50/70">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {match.lostItemTitle}
                  </p>
                </div>
                <p className="mt-1 truncate text-xs text-slate-500">
                  Paired with: {match.foundItemTitle}
                </p>
              </div>
              <span className="shrink-0 rounded-lg bg-indigo-50 px-2 py-1 font-mono text-xs font-semibold text-indigo-700">
                {match.confidenceScore}%
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <MatchStatusBadge status={match.status} />
              <DataSourceBadge source={match.source} />
            </div>

            <ul className="mt-3 space-y-1">
              {match.evidence.slice(0, 2).map((ev) => (
                <li
                  key={ev.signal}
                  className="text-xs leading-relaxed text-slate-600"
                >
                  <span className="font-medium text-slate-800">
                    {ev.signal}:
                  </span>{" "}
                  {ev.detail}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}
