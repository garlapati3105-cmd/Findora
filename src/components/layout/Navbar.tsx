import Link from "next/link";
import { Compass, ArrowRight } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
            <Compass className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-slate-900">
              CampusFind AI
            </span>
            <span className="text-[11px] font-medium text-slate-500">
              Aurora University × NIAT
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex">
          <a href="#how-it-works" className="transition-colors hover:text-slate-900">
            How it works
          </a>
          <a href="#intelligence" className="transition-colors hover:text-slate-900">
            Multi-Agent AI
          </a>
          <Link href="/dashboard" className="transition-colors hover:text-slate-900">
            Dashboard
          </Link>
          <Link href="/dashboard/matches" className="transition-colors hover:text-slate-900">
            Smart Matches
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/report-lost"
            className="hidden rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 sm:inline-flex"
          >
            Report Lost
          </Link>
          <Link
            href="/dashboard"
            className="cf-button-primary px-4 py-2"
          >
            Open Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
