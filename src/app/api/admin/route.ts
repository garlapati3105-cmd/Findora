import { NextResponse } from "next/server";
import { getAdminClient, requireAdmin } from "@/lib/supabase/admin";

export async function PATCH(request: Request) {
  const auth = await requireAdmin(request);
  if (auth.response) return auth.response;
  try {
    const body = await request.json() as { action?: "approve_claim" | "reject_claim" | "recover"; claimId?: string; reason?: string; location?: string; recipientName?: string; notes?: string };
    if (!body.action || !body.claimId) return NextResponse.json({ error: "Action and claimId are required." }, { status: 400 });
    const supabase = getAdminClient();
    const claim = await supabase.from("ownership_claims").select("id, match_id, claimant_id, status").eq("id", body.claimId).single();
    if (claim.error) throw claim.error;
    if (body.action === "approve_claim" || body.action === "reject_claim") {
      const status = body.action === "approve_claim" ? "approved" : "rejected";
      const updated = await supabase.from("ownership_claims").update({ status, review_reason: body.reason ?? null, reviewed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq("id", body.claimId).select("id, status, progress_percent, updated_at").single();
      if (updated.error) throw updated.error;
      await supabase.from("smart_matches").update({ status: status === "approved" ? "verified" : "dismissed" }).eq("id", claim.data.match_id);
      if (claim.data.claimant_id) await supabase.from("campus_notifications").insert({ user_id: claim.data.claimant_id, kind: "claim", title: status === "approved" ? "Ownership claim approved" : "Ownership claim rejected", message: body.reason ?? "An administrator reviewed the claim.", href: "/dashboard/verification", claim_id: body.claimId, match_id: claim.data.match_id });
      return NextResponse.json({ claim: updated.data });
    }
    if (!body.location?.trim() || !body.recipientName?.trim()) return NextResponse.json({ error: "Handover location and recipient name are required." }, { status: 400 });
    if (claim.data.status !== "approved") return NextResponse.json({ error: "Only approved claims can be recovered." }, { status: 409 });
    const match = await supabase.from("smart_matches").select("id, lost_report_id, found_report_id").eq("id", claim.data.match_id).single();
    if (match.error) throw match.error;
    const handover = await supabase.from("recovery_handovers").insert({ claim_id: body.claimId, match_id: claim.data.match_id, administrator_id: auth.user!.id, handover_location: body.location.trim(), recipient_name: body.recipientName.trim(), notes: body.notes?.trim() || null }).select("*").single();
    if (handover.error) { if (handover.error.code === "23505") return NextResponse.json({ error: "This claim already has a recovery handover." }, { status: 409 }); throw handover.error; }
    await supabase.from("ownership_claims").update({ recovered_at: new Date().toISOString(), recovery_notes: body.notes?.trim() || null, updated_at: new Date().toISOString() }).eq("id", body.claimId);
    await supabase.from("smart_matches").update({ status: "verified" }).eq("id", claim.data.match_id);
    await supabase.from("campus_item_reports").update({ status: "recovered" }).in("id", [match.data.lost_report_id, match.data.found_report_id]);
    if (claim.data.claimant_id) await supabase.from("campus_notifications").insert({ user_id: claim.data.claimant_id, kind: "recovery", title: "Recovery recorded", message: `Handover recorded at ${body.location.trim()}.`, href: "/dashboard/admin", claim_id: body.claimId, match_id: claim.data.match_id });
    return NextResponse.json({ handover: handover.data });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Administrator action failed." }, { status: 500 }); }
}
