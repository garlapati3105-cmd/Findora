"use client";

import { useState } from "react";
import { MapPin, Search, Clock } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import {
  DataSourceBadge,
  ReportStatusBadge,
  ReportTypeBadge,
} from "@/components/ui/Badge";
import { filterReports, formatCampusDateTime } from "@/lib/dashboard-service";
import type { CampusItemReport } from "@/types/campusfind";

export function RecentReportsTable({
  reports,
}: {
  reports: CampusItemReport[];
}) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "lost" | "found">("all");

  const visibleReports = filterReports(reports, query, typeFilter);

  return (
    <Card>
      <CardHeader
        title="Recent Campus Reports"
        description="Lost and found intake queue across Aurora University & NIAT"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter item or zone..."
                className="h-9 w-48 rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
              {(["all", "lost", "found"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTypeFilter(tab)}
                  className={`rounded-lg px-2.5 py-1 font-medium capitalize transition-colors ${
                    typeFilter === tab
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-medium uppercase tracking-wider text-slate-500">
              <th className="px-6 py-3">Item & Category</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Campus Zone</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Record Origin</th>
              <th className="px-6 py-3 text-right">Reported</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleReports.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-10 text-center text-sm text-slate-500"
                >
                  No reports match your current filter.
                </td>
              </tr>
            ) : (
              visibleReports.map((report) => (
                <tr
                  key={report.id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">
                      {report.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {report.category} • {report.reporterLabel}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <ReportTypeBadge type={report.type} />
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      {report.location}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <ReportStatusBadge status={report.status} />
                  </td>
                  <td className="px-4 py-4">
                    <DataSourceBadge source={report.source} />
                  </td>
                  <td className="px-6 py-4 text-right text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3 text-slate-400" />
                      {formatCampusDateTime(report.createdAt)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
