import "server-only";

import { getAuthenticatedUser, getSupabaseAdmin, isAuthorizedAdmin } from "@/lib/supabase/server";

export async function requireAdmin(request: Request) {
  const user = await getAuthenticatedUser(request);
  if (!user) return { user: null, response: Response.json({ error: "Authentication required." }, { status: 401 }) };
  if (!isAuthorizedAdmin(user.email)) return { user: null, response: Response.json({ error: "Administrator access required." }, { status: 403 }) };
  return { user, response: null };
}

export function getAdminClient() { return getSupabaseAdmin(); }
