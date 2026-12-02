"use client";

import Link from "next/link";
import {
  BarChart3,
  Eye,
  EyeOff,
  Lock,
  RotateCcw,
  ShieldCheck,
  Unlock,
  X,
} from "lucide-react";
import { VERSION_EPISODES, type VersionEpisodeId } from "@/data/workshopContent";
import type { PublicWorkshopState } from "@/lib/workshopRepo";

interface PresenterDrawerProps {
  open: boolean;
  workshop: PublicWorkshopState;
  actionError?: string | null;
  onClose: () => void;
  onPresenterAction: (
    action: "toggle_episode" | "toggle_diagram" | "unlock_all" | "reset_to_v0",
    episode?: VersionEpisodeId,
  ) => Promise<void>;
}

export default function PresenterDrawer({
  open,
  workshop,
  actionError,
  onClose,
  onPresenterAction,
}: PresenterDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-xl flex-col border-l border-white/15 bg-[#161616] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#E50914]" />
            <div>
              <h2 className="text-lg font-extrabold text-white">
                Presenter Control Room
              </h2>
              <p className="text-xs text-zinc-400">
                Episode access and diagram controls
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close presenter controls"
            className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <Link
            href="/presenter/students"
            className="flex items-center justify-between gap-3 rounded-xl border border-[#E50914]/30 bg-[#E50914]/10 p-4 transition hover:border-[#E50914]/60 hover:bg-[#E50914]/15"
          >
            <span>
              <span className="block text-sm font-bold text-white">
                Student Quiz Dashboard
              </span>
              <span className="mt-1 block text-xs text-zinc-400">
                View student progress and quiz answers on a full page
              </span>
            </span>
            <BarChart3 className="h-5 w-5 shrink-0 text-[#ff737b]" />
          </Link>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void onPresenterAction("unlock_all")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#46D369]/20 px-3.5 py-2 text-xs font-bold text-[#46D369] transition hover:bg-[#46D369]/30"
            >
              <Unlock className="h-3.5 w-3.5" />
              Unlock Everything
            </button>

            <button
              type="button"
              onClick={() => void onPresenterAction("reset_to_v0")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#222222] px-3.5 py-2 text-xs font-bold text-zinc-200 transition hover:border-white/35"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Batch to V0
            </button>
          </div>

          {actionError && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-3 text-sm text-red-200"
            >
              {actionError}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Episode & Solution Diagram Locks
            </h3>

            {VERSION_EPISODES.map((episode) => {
              const isEpisodeUnlocked = workshop.unlockedEpisodes.includes(
                episode.id,
              );
              const areDiagramsUnlocked = workshop.unlockedDiagrams.includes(
                episode.id,
              );
              const isBaseEpisode = episode.id === "v0";

              return (
                <div
                  key={episode.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#1d1d1d] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-sm font-bold text-white">
                      {episode.code} — {episode.title}
                    </div>
                    <div className="text-xs text-zinc-400">
                      Episode: {isEpisodeUnlocked ? "Unlocked" : "Locked"} ·
                      Diagrams: {areDiagramsUnlocked ? "Visible" : "Hidden"}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isBaseEpisode}
                      onClick={() =>
                        void onPresenterAction("toggle_episode", episode.id)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition ${
                        isBaseEpisode
                          ? "cursor-default bg-white/10 text-zinc-400"
                          : isEpisodeUnlocked
                            ? "bg-[#46D369]/20 text-[#46D369] hover:bg-[#46D369]/30"
                            : "bg-[#E50914] text-white hover:bg-[#f6121d]"
                      }`}
                    >
                      {isEpisodeUnlocked ? (
                        <Unlock className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {isBaseEpisode
                        ? "Always Open"
                        : isEpisodeUnlocked
                          ? "Open"
                          : "Unlock"}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void onPresenterAction("toggle_diagram", episode.id)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold transition ${
                        areDiagramsUnlocked
                          ? "border-[#46D369]/40 bg-[#46D369]/15 text-[#46D369]"
                          : "border-white/15 bg-[#141414] text-zinc-300 hover:border-white/35"
                      }`}
                    >
                      {areDiagramsUnlocked ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Diagrams On
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Reveal Diagrams
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
