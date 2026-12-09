"use client";

import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

export function ClaimStartButton({ matchId }: { matchId: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  async function start() {
    const claimantName = window.prompt("Enter your name to start ownership verification:");
    if (!claimantName?.trim()) return;
    setBusy(true); setMessage(null);
    try { const session = getSupabaseBrowser() ? (await getSupabaseBrowser()!.auth.getSession()).data.session : null; if (!session) throw new Error("Sign in before starting verification."); const response = await fetch("/api/claims", { method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ matchId, claimantName }) }); const result = await response.json() as { error?: string }; if (!response.ok) throw new Error(result.error); setMessage("Verification started. Open Ownership Verification to answer the private prompt."); } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to start verification."); } finally { setBusy(false); }
  }
  return <div className="flex flex-wrap items-center gap-2"><button type="button" onClick={start} disabled={busy} className="cf-button-secondary px-3 py-1.5 text-xs">{busy ? "Starting…" : "Start verification"}</button>{message ? <span className="text-xs text-slate-500">{message}</span> : null}</div>;
}
