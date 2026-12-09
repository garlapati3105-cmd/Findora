import { NextResponse } from "next/server";
import { getSupabaseAdmin, getAuthenticatedUser } from "@/lib/supabase/server";
import { SUPABASE_BUCKETS } from "@/lib/supabase/config";
import { analyzeItemImage } from "@/lib/vision-service";
import { recordAgentEvent } from "@/lib/workflow-orchestrator";
import { scoreCandidate } from "@/lib/matching-service";
import type { CampusItemReport, ItemCategory, ReportType } from "@/types/campusfind";

const categories: ItemCategory[] = ["Electronics", "ID & Cards", "Bags & Wallets", "Keys", "Books & Notes", "Accessories", "Clothing", "Other"];
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function text(form: FormData, key: string) { return String(form.get(key) ?? "").trim(); }

export async function POST(request: Request) {
  const started = Date.now();
  const agentStarted = new Date().toISOString();
  const user = await getAuthenticatedUser(request);
  if (!user) return NextResponse.json({ error: "Authentication required to submit a report." }, { status: 401 });
  try {
    const form = await request.formData();
    const type = text(form, "type") as ReportType;
    const title = text(form, "title");
    const category = text(form, "category") as ItemCategory;
    const description = text(form, "description");
    const location = text(form, "location");
    const occurredAt = text(form, "occurredAt");
    const privateClueSummary = text(form, "privateClueSummary");
    const reporterLabel = text(form, "reporterLabel") || "Campus Member";
    const image = form.get("image");

    if (!["lost", "found"].includes(type) || !categories.includes(category) || title.length < 2 || title.length > 160 || description.length < 2 || description.length > 4000 || !location || !privateClueSummary || Number.isNaN(new Date(occurredAt).getTime())) {
      return NextResponse.json({ error: "Please provide valid report details." }, { status: 400 });
    }
    if (image && image instanceof File && image.size > 0 && (!IMAGE_TYPES.has(image.type) || image.size > MAX_IMAGE_BYTES)) return NextResponse.json({ error: "Image must be JPG, PNG, or WebP and no larger than 8 MB." }, { status: 400 });

    const supabase = getSupabaseAdmin();
    await recordAgentEvent({ agentName: "Intake Agent", agentRole: "Validated report input", status: "completed", taskSummary: `Validated ${type} report for ${title}`, startedAt: agentStarted, completedAt: new Date().toISOString(), durationMs: Date.now() - started });

    let imagePath: string | null = null;
    let visionAttributes = null;
    if (image && image instanceof File && image.size > 0) {
      imagePath = `${type}/${crypto.randomUUID()}-${image.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const upload = await supabase.storage.from(SUPABASE_BUCKETS.itemImages).upload(imagePath, image, { contentType: image.type, upsert: false });
      if (upload.error) throw new Error(`Image upload failed: ${upload.error.message}`);
      visionAttributes = await analyzeItemImage(image);
      await recordAgentEvent({ agentName: "Vision Agent", agentRole: "Gemini image attribute extraction", status: "completed", taskSummary: `Extracted structured visual attributes for ${title}`, startedAt: new Date().toISOString(), completedAt: new Date().toISOString(), durationMs: Date.now() - started });
    }

    const reportInsert = await supabase.from("campus_item_reports").insert({ type, title, category, description, location, occurred_at: new Date(occurredAt).toISOString(), status: "open", image_path: imagePath, image_url: null, vision_attributes: visionAttributes, private_clue_summary: privateClueSummary, reporter_label: reporterLabel, owner_id: user?.id ?? null }).select("id, type, title, category, description, location, occurred_at, created_at, status, image_path, vision_attributes, reporter_label").single();
    if (reportInsert.error) throw reportInsert.error;
    const report = reportInsert.data as Record<string, unknown>;

    const opposite = type === "lost" ? "found" : "lost";
    const candidatesResult = await supabase.from("campus_item_reports").select("*").eq("type", opposite).neq("status", "archived").limit(100);
    if (candidatesResult.error) throw candidatesResult.error;
    const current: CampusItemReport = { id: String(report.id), type, title, category, description, location, occurredAt: String(report.occurred_at), createdAt: String(report.created_at), status: "open", imagePath: imagePath ?? undefined, visionAttributes: visionAttributes ?? undefined, privateClueSummary: "Private details protected", reporterLabel, source: "supabase" };
    const matches = (candidatesResult.data ?? []).map((row) => ({ id: String(row.id), type: row.type as ReportType, title: String(row.title), category: row.category as ItemCategory, description: String(row.description), location: String(row.location), occurredAt: String(row.occurred_at), createdAt: String(row.created_at), status: row.status, imageUrl: row.image_url ?? undefined, imagePath: row.image_path ?? undefined, visionAttributes: row.vision_attributes ?? undefined, privateClueSummary: "", reporterLabel: String(row.reporter_label), source: "supabase" as const })).map((candidate) => type === "lost" ? scoreCandidate(current, candidate) : scoreCandidate(candidate, current)).filter((match): match is NonNullable<typeof match> => Boolean(match));
    const storedMatches = [];
    for (const match of matches) {
      const lostId = type === "lost" ? current.id : match.lostReportId;
      const foundId = type === "found" ? current.id : match.foundReportId;
      const saved = await supabase.from("smart_matches").upsert({ lost_report_id: lostId, found_report_id: foundId, confidence_score: match.confidenceScore, status: "pending_review", evidence: match.evidence }, { onConflict: "lost_report_id,found_report_id" }).select("*").single();
      if (!saved.error) storedMatches.push(saved.data);
    }
    if (matches.length) {
      await supabase.from("campus_item_reports").update({ status: "matched" }).in("id", [current.id, ...matches.flatMap((m) => [m.lostReportId, m.foundReportId])]);
    }
    await recordAgentEvent({ agentName: "Matching Agent", agentRole: "Explainable lost-and-found candidate scoring", status: "completed", taskSummary: `Evaluated ${candidatesResult.data?.length ?? 0} compatible candidates and stored ${storedMatches.length} matches`, startedAt: new Date().toISOString(), completedAt: new Date().toISOString(), durationMs: Date.now() - started });
    for (const match of storedMatches) await supabase.from("campus_notifications").insert({ user_id: user.id, kind: "match", title: `Potential match detected (${match.confidence_score}%)`, message: `A matching agent found a candidate for ${title}.`, href: "/dashboard/matches" });
    const reportResponse = { id: current.id, type: current.type, title: current.title, category: current.category, description: current.description, location: current.location, occurredAt: current.occurredAt, createdAt: current.createdAt, status: current.status, imagePath: current.imagePath, visionAttributes: current.visionAttributes, reporterLabel: current.reporterLabel, source: current.source };
    return NextResponse.json({ report: reportResponse, matches: storedMatches });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Report submission failed.";
    try { await recordAgentEvent({ agentName: "Report Workflow", agentRole: "Submission error handling", status: "failed", taskSummary: "Report workflow failed", startedAt: agentStarted, completedAt: new Date().toISOString(), durationMs: Date.now() - started, errorMessage: message }); } catch { /* Preserve the original error response. */ }
    return NextResponse.json({ error: message }, { status: message.includes("not configured") ? 503 : 500 });
  }
}
