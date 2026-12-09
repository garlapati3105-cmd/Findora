"use client";

import { useEffect, useState } from "react";
import { DEMO_REPORTS } from "@/lib/demo-data";
import type { CampusItemReport } from "@/types/campusfind";

const LOCAL_REPORTS_KEY = "campusfind_local_reports_v1";

export function useCampusReports() {
  const [localReports, setLocalReports] = useState<CampusItemReport[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_REPORTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CampusItemReport[];
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setLocalReports(parsed);
        }
      }
    } catch {
      // Ignore malformed localStorage entries
    } finally {
      setHydrated(true);
    }
  }, []);

  const addLocalReport = (
    draft: Omit<CampusItemReport, "id" | "createdAt" | "status" | "source">
  ): CampusItemReport => {
    const newReport: CampusItemReport = {
      ...draft,
      id: `rep-local-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "open",
      source: "local",
    };

    const next = [newReport, ...localReports];
    setLocalReports(next);
    try {
      window.localStorage.setItem(LOCAL_REPORTS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    return newReport;
  };

  const clearLocalReports = () => {
    setLocalReports([]);
    try {
      window.localStorage.removeItem(LOCAL_REPORTS_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const allReports = [...localReports, ...DEMO_REPORTS].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return {
    reports: allReports,
    localCount: localReports.length,
    hydrated,
    addLocalReport,
    clearLocalReports,
  };
}
