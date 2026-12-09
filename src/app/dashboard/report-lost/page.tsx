import { DashboardShell } from "@/components/layout/DashboardShell";
import { ReportItemForm } from "@/components/reports/ReportItemForm";
import { getSupabaseReadiness } from "@/lib/supabase/config";

export default function ReportLostPage() {
  const readiness = getSupabaseReadiness();

  return (
    <DashboardShell
      supabaseConfigured={readiness.configured}
      title="Report a Lost Item"
      subtitle="Submit visual details and private identifying clues for matching"
    >
      <ReportItemForm type="lost" />
    </DashboardShell>
  );
}
