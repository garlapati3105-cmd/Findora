"use client";

import { useState } from "react";
import type { OwnershipClaim } from "@/types/campusfind";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

export function VerificationClaimForm({ claim }: { claim: OwnershipClaim }) {
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const question = claim.questions[0];
  async function submit() {
    setBusy(true); setMessage(null);
    try { const session = getSupabaseBrowser() ? (await getSupabaseBrowser()!.auth.getSession()).data.session : null; if (!session) throw new Error("Sign in before submitting verification."); const response = await fetch("/api/claims", { method: "PATCH", headers: { "content-type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ claimId: claim.id, answers: { [question.id]: answer } }) }); const result = await response.json() as { error?: string; claim?: { status: string; progress_percent: number } }; if (!response.ok) throw new Error(result.error); setMessage(result.claim?.status === "under_review" ? "Submitted for authorized review." : "Answer recorded. More verification may be required."); } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to submit answer."); } finally { setBusy(false); }
  }
  return <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"><label className="block text-xs font-semibold text-slate-800" htmlFor={`answer-${claim.id}`}>{question.prompt}</label><textarea id={`answer-${claim.id}`} value={answer} onChange={(event) => setAnswer(event.target.value)} rows={2} className="cf-input mt-2 resize-y" placeholder="Answer using details only the owner would know." /><button type="button" onClick={submit} disabled={busy || !answer.trim()} className="cf-button-primary mt-2">{busy ? "Submitting…" : "Submit answer"}</button>{message ? <p className="text-xs text-slate-600">{message}</p> : null}</div>;
}
