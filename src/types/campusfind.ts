export type ReportType = "lost" | "found";

export type ItemCategory =
  | "Electronics"
  | "ID & Cards"
  | "Bags & Wallets"
  | "Keys"
  | "Books & Notes"
  | "Accessories"
  | "Clothing"
  | "Other";

export type ReportStatus =
  | "open"
  | "matched"
  | "verification_pending"
  | "recovered"
  | "archived";

export type DataSourceOrigin = "demo" | "local" | "supabase";

export interface VisionAttributes {
  category: ItemCategory;
  objectType: string;
  color: string;
  brand: string | null;
  visibleCharacteristics: string[];
  confidence: number;
}

export interface CampusItemReport {
  id: string;
  type: ReportType;
  title: string;
  category: ItemCategory;
  description: string;
  location: string;
  occurredAt: string; // ISO 8601
  createdAt: string; // ISO 8601
  status: ReportStatus;
  imageUrl?: string;
  imagePath?: string;
  visionAttributes?: VisionAttributes;
  privateClueSummary: string;
  reporterLabel: string;
  source: DataSourceOrigin;
}

export type MatchStatus =
  | "pending_review"
  | "verification_sent"
  | "verified"
  | "dismissed";

export interface MatchEvidence {
  signal: "Visual Similarity" | "Location Proximity" | "Temporal Window" | "Category & Specs";
  detail: string;
  weight: number; // 0-100
}

export interface SmartMatch {
  id: string;
  lostReportId: string;
  foundReportId: string;
  lostItemTitle: string;
  foundItemTitle: string;
  confidenceScore: number; // 0-100
  status: MatchStatus;
  evidence: MatchEvidence[];
  createdAt: string;
  source: DataSourceOrigin;
}

export type VerificationStatus =
  | "awaiting_answers"
  | "under_review"
  | "approved"
  | "rejected";

export interface VerificationQuestion {
  id: string;
  prompt: string;
  expectedHint?: string;
  claimantAnswer?: string;
}

export interface OwnershipClaim {
  id: string;
  matchId: string;
  itemTitle: string;
  claimantName: string;
  status: VerificationStatus;
  progressPercent: number;
  questions: VerificationQuestion[];
  updatedAt: string;
  source: DataSourceOrigin;
}

export type NotificationKind = "match" | "claim" | "recovery" | "system";

export interface CampusNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  href?: string;
  source: DataSourceOrigin;
}

export type AgentRunStatus = "completed" | "running" | "failed" | "idle";

export interface AgentWorkflowEvent {
  id: string;
  agentName: string;
  agentRole: string;
  status: AgentRunStatus;
  taskSummary: string;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  errorMessage?: string;
  source: DataSourceOrigin;
}

export interface DashboardMetrics {
  totalLost: number;
  totalFound: number;
  potentialMatches: number;
  recoveredItems: number;
  recoveryRatePercent: number;
}
