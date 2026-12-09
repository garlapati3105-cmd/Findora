import { NextResponse } from "next/server";
import { getSupabaseAdmin, getAuthenticatedUser } from "@/lib/supabase/server";
import { createHash } from "node:crypto";
import { consumeRateLimit } from "@/lib/security/rate-limit";

function normalized(value: string) { return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
function digest(value: string) { return createHash("sha256").update(normalized(value)).digest("hex"); }

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    const rate = consumeRateLimit(`claim-start:${user.id}`, 5, 60 * 60 * 1000);
    if (!rate.allowed) return NextResponse.json({ error: "Too many verification attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const body = await request.json() as { matchId?: string; claimantName?: string };
    if (!body.matchId || !body.claimantName?.trim()) return NextResponse.json({ error: "A match and claimant name are required." }, { status: 400 });
    const supabase = getSupabaseAdmin();
    const match = await supabase.from("smart_matches").select("id, lost_report_id").eq("id", body.matchId).maybeSingle();
    if (match.error) throw match.error;
    if (!match.data) return NextResponse.json({ error: "Match not found." }, { status: 404 });
    const report = await supabase.from("campus_item_reports").select("id, title, private_clue_summary, owner_id, status").eq("id", match.data.lost_report_id).single();
    if (report.error) throw report.error;
    if (report.data.owner_id !== user.id) return NextResponse.json({ error: "Only the lost-item owner can initiate verification." }, { status: 403 });
    if (["recovered", "archived"].includes(report.data.status)) return NextResponse.json({ error: "This report is no longer eligible for verification." }, { status: 409 });
    const existing = await supabase.from("ownership_claims").select("id").eq("match_id", body.matchId).eq("claimant_id", user.id).not("status", "in", "(rejected)").maybeSingle();
    if (existing.error) throw existing.error;
    if (existing.data) return NextResponse.json({ error: "You already have an active claim for this match." }, { status: 409 });
    const questions = [{ id: crypto.randomUUID(), prompt: "Describe one private identifying detail you recorded for this item." }];
    const created = await supabase.from("ownership_claims").insert({ match_id: body.matchId, claimant_id: user.id, claimant_name: body.claimantName.trim(), status: "awaiting_answers", progress_percent: 0, questions, answer_state: { [questions[0].id]: { expectedHash: digest(String(report.data.private_clue_summary)), answered: false } } }).select("id, match_id, claimant_name, status, progress_percent, questions, updated_at").single();
    if (created.error) throw created.error;
    await supabase.from("campus_notifications").insert({ user_id: user.id, kind: "claim", title: "Ownership verification started", message: `A verification claim was started for ${String(report.data.title)}.`, href: "/dashboard/verification", claim_id: created.data.id, match_id: body.matchId });
    return NextResponse.json({ claim: created.data });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create claim." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);
    if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    const rate = consumeRateLimit(`claim-answer:${user.id}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) return NextResponse.json({ error: "Too many verification attempts. Please try again later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } });
    const body = await request.json() as { claimId?: string; answers?: Record<string, string> };
    if (!body.claimId || !body.answers || typeof body.answers !== "object") return NextResponse.json({ error: "Claim id and answers are required." }, { status: 400 });
    const supabase = getSupabaseAdmin();
    const claim = await supabase.from("ownership_claims").select("id, match_id, claimant_id, status, progress_percent, answer_state").eq("id", body.claimId).single();
    if (claim.error) throw claim.error;
    if (claim.data.claimant_id !== user.id) return NextResponse.json({ error: "You cannot modify this claim." }, { status: 403 });
    if (["approved", "rejected"].includes(claim.data.status)) return NextResponse.json({ error: "This claim is already closed." }, { status: 409 });
    const state = (claim.data.answer_state ?? {}) as Record<string, { expectedHash?: string; answered?: boolean }>;
    let correct = 0;
    for (const [questionId, answer] of Object.entries(body.answers)) {
      if (!answer?.trim() || !state[questionId]?.expectedHash) continue;
      state[questionId].answered = digest(answer) === state[questionId].expectedHash;
      if (state[questionId].answered) correct += 1;
    }
    const total = Math.max(Object.keys(state).length, 1);
    const progress = Math.round((Object.values(state).filter((value) => value.answered).length / total) * 100);
    const status = progress === 100 ? "under_review" : "awaiting_answers";
    const updated = await supabase.from("ownership_claims").update({ answer_state: state, progress_percent: progress, status, updated_at: new Date().toISOString() }).eq("id", body.claimId).select("id, status, progress_percent, updated_at").single();
    if (updated.error) throw updated.error;
    await supabase.from("campus_notifications").insert({ kind: "claim", title: status === "under_review" ? "Claim submitted for review" : "Verification answer received", message: status === "under_review" ? "A claim is ready for authorized review." : "A verification answer was recorded.", href: "/dashboard/verification", claim_id: body.claimId, match_id: claim.data.match_id });
    return NextResponse.json({ claim: updated.data, correctAnswers: status === "under_review" ? correct : undefined });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to evaluate claim." }, { status: 500 });
  }
}
