import "server-only";

import type { AgentWorkflowEvent } from "@/types/campusfind";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function recordAgentEvent(input: Omit<AgentWorkflowEvent, "id" | "source">) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("agent_workflow_events").insert({
    agent_name: input.agentName,
    agent_role: input.agentRole,
    status: input.status,
    task_summary: input.taskSummary,
    started_at: input.startedAt,
    completed_at: input.completedAt ?? null,
    duration_ms: input.durationMs ?? null,
    error_message: input.errorMessage ?? null,
  });
  if (error) throw error;
}
