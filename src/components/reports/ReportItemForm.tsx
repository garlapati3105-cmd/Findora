"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { Upload, CheckCircle2, Lock, ArrowRight, Image as ImageIcon } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { CAMPUS_LOCATIONS } from "@/lib/demo-data";
import type { ItemCategory, ReportType } from "@/types/campusfind";

const CATEGORIES: ItemCategory[] = [
  "Electronics",
  "ID & Cards",
  "Bags & Wallets",
  "Keys",
  "Books & Notes",
  "Accessories",
  "Clothing",
  "Other",
];

export function ReportItemForm({ type }: { type: ReportType }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ItemCategory>("Electronics");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState<string>(CAMPUS_LOCATIONS[0]);
  const [occurredAt, setOccurredAt] = useState("");

  useEffect(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOccurredAt(now.toISOString().slice(0, 16));
  }, []);
  const [privateClueSummary, setPrivateClueSummary] = useState("");
  const [reporterLabel, setReporterLabel] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLost = type === "lost";

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setError("Choose a JPG, PNG, or WebP image smaller than 8 MB.");
      return;
    }
    setImageFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !privateClueSummary.trim()) {
      setError("Complete the required report fields before submitting.");
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      const body = new FormData();
      body.set("type", type);
      body.set("title", title.trim());
      body.set("category", category);
      body.set("description", description.trim());
      body.set("location", location);
      body.set("occurredAt", occurredAt);
      body.set("privateClueSummary", privateClueSummary.trim());
      body.set("reporterLabel", reporterLabel.trim());
      if (imageFile) body.set("image", imageFile);
      const response = await fetch("/api/reports", { method: "POST", body });
      const result = (await response.json()) as { report?: { id: string }; error?: string };
      if (!response.ok || !result.report) throw new Error(result.error || "Report submission failed.");
      setSubmittedId(result.report.id);
      setTitle("");
      setDescription("");
      setPrivateClueSummary("");
      setImageFile(null);
      setPreviewUrl(null);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Report submission failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader
            title={isLost ? "Report a Lost Item" : "Report a Found Item"}
            description={
              isLost
                ? "Provide visual and private identifying clues so CampusFind AI can verify ownership."
                : "Log an item found on campus. Private details stay hidden from public listings."
            }
          />

          <form onSubmit={handleSubmit} className="space-y-5 p-6">
            {submittedId ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="font-semibold">
                      Report saved to Supabase ({submittedId})
                    </p>
                    <p className="mt-1 text-xs text-emerald-800">
                      The server workflow stored the report and evaluated compatible candidates using recorded evidence.
                    </p>
                    <Link
                      href="/dashboard"
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 underline underline-offset-2"
                    >
                      View in Dashboard
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ) : null}
            {error ? <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div> : null}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Item Name *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isLost
                      ? "e.g., Space Gray MacBook Air M2"
                      : "e.g., Black Leather Wallet"
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Public Description *
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Color, brand, size, visible stickers, or case details..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  {isLost ? "Last Seen Location *" : "Found Location *"}
                </label>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                >
                  {CAMPUS_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={occurredAt}
                  onChange={(e) => setOccurredAt(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-900">
                <Lock className="h-3.5 w-3.5" />
                {isLost
                  ? "Private Identifying Clues *"
                  : "Private Identifying Details *"}
              </label>
              <p className="mt-1 text-xs text-amber-800/90">
                Never shown publicly. Used by the Ownership Verification Agent to challenge claimants.
              </p>
              <textarea
                required
                rows={2}
                value={privateClueSummary}
                onChange={(e) => setPrivateClueSummary(e.target.value)}
                placeholder="e.g., Lock screen wallpaper, engraved initials, contents inside pocket, last 4 digits of serial..."
                className="mt-2 w-full rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Your Name / Campus Role (Optional)
              </label>
              <input
                type="text"
                value={reporterLabel}
                onChange={(e) => setReporterLabel(e.target.value)}
                placeholder="e.g., Sneha V. (B.Tech AI & DS)"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <Link
                href="/dashboard"
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
              >
                {isSubmitting ? "Analyzing & Saving…" : isLost ? "Save Lost Report" : "Save Found Report"}
              </button>
            </div>
          </form>
        </Card>
      </div>

      {/* Image Upload & Preview */}
      <div className="space-y-4">
        <Card>
          <CardHeader
            title="Item Photo & Preview"
            description="Used for visual similarity matching"
          />
          <div className="p-6">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-6 text-center transition-colors hover:border-slate-300 hover:bg-slate-50">
              <Upload className="h-7 w-7 text-slate-400" />
              <span className="mt-2 text-sm font-medium text-slate-700">
                Upload item image
              </span>
              <span className="mt-1 text-xs text-slate-500">
                PNG, JPG, or WebP up to 8 MB
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Uploaded item preview"
                  className="h-52 w-full object-cover"
                />
              ) : (
                <div className="flex h-52 flex-col items-center justify-center text-slate-400">
                  <ImageIcon className="h-8 w-8" />
                  <span className="mt-2 text-xs">No image selected yet</span>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
