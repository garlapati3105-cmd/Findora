import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Camera,
  CheckCircle2,
  Compass,
  Lock,
  MapPin,
  PackageCheck,
  SearchX,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Badge } from "@/components/ui/Badge";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Visual & Spatial Intake",
    description:
      "Students or campus security log lost or found items with a photo, campus zone, timestamp, and private identifying clues.",
    icon: Camera,
  },
  {
    step: "02",
    title: "Multi-Agent Smart Matching",
    description:
      "Specialized intake and semantic-matching agents cross-reference visual attributes, campus proximity, and time windows.",
    icon: Sparkles,
  },
  {
    step: "03",
    title: "Private Ownership Verification",
    description:
      "Before any handover, claimants answer private verification prompts generated from hidden clues—preventing false claims.",
    icon: ShieldCheck,
  },
] as const;

const CAMPUS_TRUST_METRICS = [
  { label: "Active Campus Zones", value: "8 Zones", note: "Aurora & NIAT Blocks" },
  { label: "Verification Privacy", value: "100%", note: "Private clues masked" },
  { label: "Demo Match Accuracy", value: "93%", note: "Pilot seed benchmark" },
  { label: "Specialized Agents", value: "4 Agents", note: "Intake to Handover" },
] as const;

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                PromptWars × NIAT × Aurora University
              </div>

              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                Reuniting campus belongings with{" "}
                <span className="text-indigo-600">intelligent matching</span>{" "}
                and verified trust.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                CampusFind AI replaces chaotic campus group chats and paper ledgers with structured intake, multi-agent visual & spatial matching, and private ownership verification.
              </p>

              {/* Primary Entry Points */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/dashboard/report-lost"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-all hover:bg-slate-800"
                >
                  <SearchX className="h-4 w-4" />
                  Report a Lost Item
                </Link>
                <Link
                  href="/dashboard/report-found"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-xs transition-all hover:bg-slate-50"
                >
                  <PackageCheck className="h-4 w-4 text-emerald-600" />
                  Report a Found Item
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700"
                >
                  Explore Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Visual Preview Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-5 shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-indigo-600" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                      Sample Match Preview
                    </span>
                  </div>
                  <Badge tone="neutral">Demo Seed</Badge>
                </div>

                <div className="mt-4 space-y-3.5">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-rose-600">
                        Lost Report
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        #rep-lost-101
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      Space Gray MacBook Air M2 (13-inch)
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      NIAT Innovation Lab — Block B
                    </p>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-indigo-50/80 px-4 py-2.5 text-xs font-medium text-indigo-800 ring-1 ring-indigo-200/80">
                    <span>Semantic & Spatial Confidence</span>
                    <span className="font-mono text-sm font-bold">94%</span>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-emerald-600">
                        Found Report
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        #rep-found-204
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      Apple MacBook Air in Charcoal Sleeve
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                      <Lock className="h-3.5 w-3.5 text-amber-600" />
                      Private verification clues sealed until claim
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust & Pilot Metrics */}
          <div className="mt-14 grid gap-4 border-t border-slate-100 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {CAMPUS_TRUST_METRICS.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/70 bg-slate-50/60 px-5 py-4"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            How CampusFind AI Works
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            From lost report to verified handover in three structured steps
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Multi-Agent Architecture Overview */}
      <section
        id="intelligence"
        className="border-t border-slate-200/80 bg-white py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                Coordinated Multi-Agent Pipeline
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Transparent AI workflows built for campus security & students
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Every candidate match explains why two reports were paired—combining visual cues, campus zone proximity, and temporal windows—while keeping private identifying details locked.
              </p>
              <ul className="mt-6 space-y-3 text-sm text-slate-700">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  Intake & Vision Triage Agent normalizes photos and categories
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  Semantic & Spatial Matcher scores candidate pairs with evidence
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  Ownership Verification Agent protects against false claims
                </li>
              </ul>
              <div className="mt-7">
                <Link
                  href="/dashboard/agents"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  <Bot className="h-4 w-4 text-indigo-600" />
                  Inspect Agent Activity Console
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Privacy First
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  Sealed Identifying Clues
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Serial numbers, wallpapers, and pocket contents are never exposed in public feeds.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Supabase Ready
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  Clean Persistence Layer
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Strict TypeScript domain models and separated service modules ready for Postgres & Realtime.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Campus-Wide Desk
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  Built for Aurora University & NIAT Security Desks
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Dedicated Admin Desk for reviewing claims, approving handovers, and auditing recovery metrics.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-slate-50 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-medium text-slate-700">
            <Compass className="h-4 w-4 text-slate-900" />
            CampusFind AI — PromptWars × NIAT × Aurora University
          </div>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="hover:text-slate-900">
              Dashboard
            </Link>
            <Link href="/dashboard/report-lost" className="hover:text-slate-900">
              Report Lost
            </Link>
            <Link href="/dashboard/report-found" className="hover:text-slate-900">
              Report Found
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
