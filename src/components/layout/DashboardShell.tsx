"use client";

import { useState, type ReactNode } from "react";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  SearchX,
  PackageCheck,
  Sparkles,
  ShieldCheck,
  Bell,
  Bot,
  SlidersHorizontal,
  Compass,
  Menu,
  X,
  Database,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/report-lost", label: "Report Lost", icon: SearchX },
  { href: "/dashboard/report-found", label: "Report Found", icon: PackageCheck },
  { href: "/dashboard/matches", label: "Smart Matches", icon: Sparkles },
  { href: "/dashboard/verification", label: "Verification", icon: ShieldCheck },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/agents", label: "Agent Activity", icon: Bot },
  { href: "/dashboard/admin", label: "Admin Desk", icon: SlidersHorizontal },
] as const;

export function DashboardShell({
  children,
  supabaseConfigured,
  title,
  subtitle,
  headerAction,
}: {
  children: ReactNode;
  supabaseConfigured: boolean;
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(!supabaseConfigured);
  const [signedIn, setSignedIn] = useState(!supabaseConfigured);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const client = getSupabaseBrowser();
    if (!client) return;
    client.auth.getSession().then(({ data }) => { setSignedIn(Boolean(data.session)); setAuthChecked(true); });
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session)));
    return () => listener.subscription.unsubscribe();
  }, [supabaseConfigured]);

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex flex-col gap-1 px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white">
              <Compass className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-slate-900">
                CampusFind AI
              </span>
              <span className="text-[11px] text-slate-500">Aurora × NIAT</span>
            </div>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Database className="h-3.5 w-3.5 text-slate-500" />
                Data Mode
              </span>
              <Badge tone={supabaseConfigured ? "emerald" : "amber"}>
                {supabaseConfigured ? "Supabase Ready" : "Demo Mode"}
              </Badge>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
              {supabaseConfigured
                ? "Supabase environment variables detected."
                : "Using campus demo seed + local browser session."}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
              <span className="text-sm font-semibold text-slate-900">
                CampusFind AI
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderNavLinks(() => setMobileOpen(false))}
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
          <div className="flex min-h-16 items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="cf-page-title text-lg sm:text-xl">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="cf-body text-xs sm:text-sm">{subtitle}</p>
                ) : null}
              </div>
            </div>

            {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[90rem] flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-8">
          {!authChecked ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Checking your session…</div> : !signedIn ? <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><h2 className="text-lg font-semibold text-slate-950">Sign in required</h2><p className="mt-2 text-sm leading-6 text-slate-600">Sign in to access live campus reports and ownership workflows.</p><Link href="/auth" className="cf-button-primary mt-5">Sign in</Link></div> : children}
        </main>
      </div>
    </div>
  );
}
