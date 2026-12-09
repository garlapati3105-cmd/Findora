import type {
  CampusItemReport,
  DashboardMetrics,
  ReportStatus,
  SmartMatch,
} from "@/types/campusfind";

export function computeDashboardMetrics(
  reports: CampusItemReport[],
  matches: SmartMatch[]
): DashboardMetrics {
  const totalLost = reports.filter((r) => r.type === "lost").length;
  const totalFound = reports.filter((r) => r.type === "found").length;
  const potentialMatches = matches.filter((m) => m.status !== "dismissed").length;
  const recoveredItems = reports.filter((r) => r.status === "recovered").length;

  // Each recovered pair may have a lost + found report; measure against total lost items
  const recoveredLostCount = reports.filter(
    (r) => r.type === "lost" && r.status === "recovered"
  ).length;
  const recoveryRatePercent =
    totalLost > 0 ? Math.round((recoveredLostCount / totalLost) * 100) : 0;

  return {
    totalLost,
    totalFound,
    potentialMatches,
    recoveredItems,
    recoveryRatePercent,
  };
}

export function formatCampusDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getReportStatusLabel(status: ReportStatus): string {
  switch (status) {
    case "open":
      return "Open";
    case "matched":
      return "Potential Match";
    case "verification_pending":
      return "Verifying Owner";
    case "recovered":
      return "Recovered";
    case "archived":
      return "Archived";
  }
}

export function filterReports(
  reports: CampusItemReport[],
  query: string,
  typeFilter: "all" | "lost" | "found"
): CampusItemReport[] {
  const normalizedQuery = query.trim().toLowerCase();

  return reports.filter((report) => {
    if (typeFilter !== "all" && report.type !== typeFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      report.title.toLowerCase().includes(normalizedQuery) ||
      report.category.toLowerCase().includes(normalizedQuery) ||
      report.location.toLowerCase().includes(normalizedQuery) ||
      report.description.toLowerCase().includes(normalizedQuery)
    );
  });
}
