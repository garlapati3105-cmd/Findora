import { NextResponse } from "next/server";
import { getSupabaseAdmin, getAuthenticatedUser, isAuthorizedAdmin } from "@/lib/supabase/server";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getAuthenticatedUser(request);
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  const { id } = await context.params;
  const supabase = getSupabaseAdmin();
  const report = await supabase.from("campus_item_reports").select("image_path, owner_id").eq("id", id).maybeSingle();
  if (report.error) return NextResponse.json({ error: "Unable to read report." }, { status: 500 });
  if (!report.data?.image_path) return NextResponse.json({ error: "Image not found." }, { status: 404 });
  if (report.data.owner_id !== user.id && !isAuthorizedAdmin(user.email)) return NextResponse.json({ error: "You are not allowed to access this image." }, { status: 403 });
  const signed = await supabase.storage.from("campus-item-images").createSignedUrl(report.data.image_path, 300);
  if (signed.error) return NextResponse.json({ error: "Unable to create image access URL." }, { status: 500 });
  return NextResponse.json({ url: signed.data.signedUrl, expiresInSeconds: 300 });
}
