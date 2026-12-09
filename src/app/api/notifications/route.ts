import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function PATCH(request: Request) {
  try {
    const body = await request.json() as { id?: string; all?: boolean };
    const supabase = getSupabaseAdmin();
    const query = supabase.from("campus_notifications").update({ read: true }).select("id");
    const result = body.all ? await query.eq("read", false) : body.id ? await query.eq("id", body.id) : null;
    if (!result) return NextResponse.json({ error: "Provide a notification id or all=true." }, { status: 400 });
    if (result.error) throw result.error;
    return NextResponse.json({ ok: true, updatedCount: result.data?.length ?? 0 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update notifications." }, { status: 500 });
  }
}
