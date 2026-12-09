import type { CampusItemReport, MatchEvidence, SmartMatch } from "@/types/campusfind";

type Candidate = CampusItemReport & { visionAttributes?: CampusItemReport["visionAttributes"] };

function similarity(a: string, b: string) {
  const left = new Set(a.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const right = new Set(b.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const overlap = [...left].filter((token) => right.has(token)).length;
  return Math.round((overlap / Math.max(left.size, right.size, 1)) * 100);
}

export function scoreCandidate(lost: Candidate, found: Candidate): SmartMatch | null {
  if (lost.type !== "lost" || found.type !== "found" || lost.category !== found.category) return null;

  const evidence: MatchEvidence[] = [];
  const locationScore = lost.location === found.location ? 100 : similarity(lost.location, found.location);
  const minutes = Math.abs(new Date(lost.occurredAt).getTime() - new Date(found.occurredAt).getTime()) / 60000;
  const timeScore = minutes <= 30 ? 100 : minutes <= 120 ? 85 : minutes <= 1440 ? 60 : 20;
  const textScore = similarity(`${lost.title} ${lost.description}`, `${found.title} ${found.description}`);
  const visualScore = lost.visionAttributes && found.visionAttributes
    ? Math.round((similarity(lost.visionAttributes.objectType, found.visionAttributes.objectType) +
      similarity(`${lost.visionAttributes.color} ${lost.visionAttributes.brand ?? ""}`, `${found.visionAttributes.color} ${found.visionAttributes.brand ?? ""}`)) / 2)
    : null;

  evidence.push({ signal: "Location Proximity", detail: locationScore === 100 ? `Same campus zone: ${lost.location}` : `Related location terms scored ${locationScore}%`, weight: locationScore });
  evidence.push({ signal: "Temporal Window", detail: `${Math.round(minutes)} minutes between reported timestamps`, weight: timeScore });
  evidence.push({ signal: "Category & Specs", detail: `${lost.category} category; description overlap scored ${textScore}%`, weight: textScore });
  if (visualScore !== null) evidence.push({ signal: "Visual Similarity", detail: `Gemini-derived object, color, and brand attributes scored ${visualScore}%`, weight: visualScore });

  const weighted = Math.round(locationScore * 0.25 + timeScore * 0.2 + textScore * 0.3 + (visualScore ?? textScore) * 0.25);
  if (weighted < 45) return null;
  return {
    id: "",
    lostReportId: lost.id,
    foundReportId: found.id,
    lostItemTitle: lost.title,
    foundItemTitle: found.title,
    confidenceScore: weighted,
    status: "pending_review",
    evidence,
    createdAt: new Date().toISOString(),
    source: "supabase",
  };
}
