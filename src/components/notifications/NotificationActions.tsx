"use client";

import { useState } from "react";

export function NotificationActions() {
  const [busy, setBusy] = useState(false);
  async function markAllRead() {
    setBusy(true);
    try { await fetch("/api/notifications", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ all: true }) }); window.location.reload(); } finally { setBusy(false); }
  }
  return <button type="button" disabled={busy} onClick={markAllRead} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">{busy ? "Updating…" : "Mark all read"}</button>;
}
