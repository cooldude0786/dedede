"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import type { VersionEpisodeId } from "@/data/workshopContent";

interface EpisodeSummaryProps {
  episodeId: VersionEpisodeId;
  savedSummary: string;
  onSave: (episodeId: VersionEpisodeId, text: string) => Promise<void>;
}

export default function EpisodeSummary({
  episodeId,
  savedSummary,
  onSave,
}: EpisodeSummaryProps) {
  const [draft, setDraft] = useState(savedSummary);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSave = async () => {
    setSaving(true);
    setStatus("idle");
    setErrorMessage("");
    try {
      await onSave(episodeId, draft);
      setStatus("saved");
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save your summary.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-white/15 bg-[#181818] p-5 sm:p-7">
      <div>
        <div className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
          Your Notes
        </div>
        <h3 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
          Summarize what you learned
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          In your own words, recap the main components, how a request flows through
          them, and one trade-off or observation from this episode.
        </p>
      </div>

      <textarea
        value={draft}
        maxLength={2000}
        rows={6}
        onChange={(event) => {
          setDraft(event.target.value);
          setStatus("idle");
          setErrorMessage("");
        }}
        placeholder="For example: The client sends the request to the backend. The backend validates it and stores the mapping in the database..."
        className="w-full resize-y rounded-xl border border-white/15 bg-[#111111] px-4 py-3 text-sm leading-relaxed text-white placeholder-zinc-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div aria-live="polite" className="text-xs">
          {status === "saved" && (
            <span className="inline-flex items-center gap-1.5 text-[#46D369]">
              <CheckCircle2 className="h-4 w-4" />
              Summary saved to your account.
            </span>
          )}
          {status === "error" && (
            <span className="inline-flex items-center gap-1.5 text-red-300">
              <AlertCircle className="h-4 w-4" />
              {errorMessage}
            </span>
          )}
          {status === "idle" && (
            <span className="text-zinc-500">{draft.length}/2,000 characters</span>
          )}
        </div>

        <button
          type="button"
          disabled={saving || draft === savedSummary}
          onClick={() => void handleSave()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#f6121d] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? "Saving..." : "Save Summary"}
        </button>
      </div>
    </section>
  );
}
