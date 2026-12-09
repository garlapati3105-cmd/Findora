import type { ReactNode } from "react";
import type {
  AgentRunStatus,
  DataSourceOrigin,
  MatchStatus,
  ReportStatus,
  ReportType,
  VerificationStatus,
} from "@/types/campusfind";

type BadgeTone =
  | "neutral"
  | "indigo"
  | "emerald"
  | "amber"
  | "rose"
  | "sky";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  indigo: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  sky: "bg-sky-50 text-sky-700 ring-sky-200",
};

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold leading-none ring-1 ring-inset ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function DataSourceBadge({ source }: { source: DataSourceOrigin }) {
  if (source === "supabase") {
    return <Badge tone="emerald">Live Record</Badge>;
  }
  if (source === "local") {
    return <Badge tone="sky">Local Session</Badge>;
  }
  return <Badge tone="neutral">Demo Seed</Badge>;
}

export function ReportTypeBadge({ type }: { type: ReportType }) {
  return type === "lost" ? (
    <Badge tone="rose">Lost</Badge>
  ) : (
    <Badge tone="emerald">Found</Badge>
  );
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  switch (status) {
    case "open":
      return <Badge tone="sky">Open</Badge>;
    case "matched":
      return <Badge tone="indigo">Potential Match</Badge>;
    case "verification_pending":
      return <Badge tone="amber">Verifying Owner</Badge>;
    case "recovered":
      return <Badge tone="emerald">Recovered</Badge>;
    case "archived":
      return <Badge tone="neutral">Archived</Badge>;
  }
}

export function MatchStatusBadge({ status }: { status: MatchStatus }) {
  switch (status) {
    case "pending_review":
      return <Badge tone="amber">Pending Review</Badge>;
    case "verification_sent":
      return <Badge tone="indigo">Verification Sent</Badge>;
    case "verified":
      return <Badge tone="emerald">Verified</Badge>;
    case "dismissed":
      return <Badge tone="neutral">Dismissed</Badge>;
  }
}

export function VerificationStatusBadge({ status }: { status: VerificationStatus }) {
  switch (status) {
    case "awaiting_answers":
      return <Badge tone="amber">Awaiting Answers</Badge>;
    case "under_review":
      return <Badge tone="indigo">Under Review</Badge>;
    case "approved":
      return <Badge tone="emerald">Approved</Badge>;
    case "rejected":
      return <Badge tone="rose">Rejected</Badge>;
  }
}

export function AgentStatusBadge({ status }: { status: AgentRunStatus }) {
  switch (status) {
    case "completed":
      return <Badge tone="emerald">Completed</Badge>;
    case "running":
      return <Badge tone="indigo">Running</Badge>;
    case "failed":
      return <Badge tone="rose">Failed</Badge>;
    case "idle":
      return <Badge tone="neutral">Standby</Badge>;
  }
}
