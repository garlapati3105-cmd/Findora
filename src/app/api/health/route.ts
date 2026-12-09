import { NextResponse } from "next/server";
import { getSupabaseReadiness } from "@/lib/supabase/config";

export function GET() {
  return NextResponse.json({ status: "ok", service: "campusfind-ai", supabaseConfigured: getSupabaseReadiness().configured, timestamp: new Date().toISOString() });
}
