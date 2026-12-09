"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Compass } from "lucide-react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

export default function AuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(null);
    const client = getSupabaseBrowser();
    if (!client) { setError("Supabase is not configured."); setBusy(false); return; }
    const result = await client.auth.signInWithPassword({ email, password });
    if (result.error) setError(result.error.message); else router.push("/dashboard");
    setBusy(false);
  }
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4"><div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"><Link href="/" className="flex items-center gap-2 text-sm font-semibold text-slate-900"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white"><Compass className="h-5 w-5" /></span>CampusFind AI</Link><h1 className="mt-8 text-2xl font-semibold tracking-tight text-slate-950">Sign in to CampusFind</h1><p className="mt-2 text-sm leading-6 text-slate-600">Use your university account to submit reports and manage ownership verification.</p><form onSubmit={submit} className="mt-6 space-y-4"><label className="block text-sm font-semibold text-slate-700">Email<input className="cf-input" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label><label className="block text-sm font-semibold text-slate-700">Password<input className="cf-input" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>{error ? <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p> : null}<button className="cf-button-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button></form></div></main>;
}
