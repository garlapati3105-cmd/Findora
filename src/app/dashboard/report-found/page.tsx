import { DashboardShell } from "@/components/layout/DashboardShell";
import { ReportItemForm } from "@/components/reports/ReportItemForm";
import { getSupabaseReadiness } from "@/lib/supabase/config";

export default function ReportFoundPage() {
  const readiness = getSupabaseReadiness();

  return (
    <DashboardShell
      supabaseConfigured={readiness.configured}
      title="Report a Found Item"
      subtitle="Log a found item at campus desks or labs with sealed verification details"
    >
      <ReportItemForm type="found" />
    </DashboardShell>
  );
}
