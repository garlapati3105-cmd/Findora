"use client";

import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

export function AdminActions({ claimId, status }: { claimId: string; status: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  async function act(action: "approve_claim" | "reject_claim" | "recover") {
    const client = getSupabaseBrowser(); const session = client ? (await client.auth.getSession()).data.session : null;
    if (!session) { setMessage("Sign in as an administrator first."); return; }
    const location = action === "recover" ? window.prompt("Handover location:") : undefined;
    const recipientName = action === "recover" ? window.prompt("Recipient name:") : undefined;
    if (action === "recover" && (!location || !recipientName)) return;
    setBusy(true); setMessage(null);
    try { const response = await fetch("/api/admin", { method: "PATCH", headers: { "content-type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ action, claimId, location, recipientName }) }); const result = await response.json() as { error?: string }; if (!response.ok) throw new Error(result.error); window.location.reload(); } catch (error) { setMessage(error instanceof Error ? error.message : "Action failed."); } finally { setBusy(false); }
  }
  return <div className="flex flex-wrap items-center gap-2"><button type="button" disabled={busy || status !== "under_review"} onClick={() => act("approve_claim")} className="cf-button-primary px-3 py-1.5 text-xs">Approve</button><button type="button" disabled={busy || status !== "under_review"} onClick={() => act("reject_claim")} className="cf-button-secondary px-3 py-1.5 text-xs">Reject</button><button type="button" disabled={busy || status !== "approved"} onClick={() => act("recover")} className="cf-button-secondary px-3 py-1.5 text-xs">Record handover</button>{message ? <span className="text-xs text-slate-500">{message}</span> : null}</div>;
}
