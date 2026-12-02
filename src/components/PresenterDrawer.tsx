"use client";

import { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Unlock,
  Users,
  X,
} from "lucide-react";
import { VERSION_EPISODES, type VersionEpisodeId } from "@/data/workshopContent";
import type { PublicWorkshopState } from "@/lib/workshopRepo";

interface StudentRow {
  id: number;
  name: string;
  email: string;
  lastEpisode: string;
  completedEpisodes: string[];
  readTopicsCount: number;
  quizzes: Record<string, { score: number; total: number }>;
}

interface PresenterDrawerProps {
  open: boolean;
  workshop: PublicWorkshopState;
  onClose: () => void;
  onPresenterAction: (
    action: "toggle_episode" | "toggle_diagram" | "unlock_all" | "reset_to_v0",
    episode?: VersionEpisodeId,
  ) => Promise<void>;
}

export default function PresenterDrawer({
  open,
  workshop,
  onClose,
  onPresenterAction,
}: PresenterDrawerProps) {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [resetStudentId, setResetStudentId] = useState<number | null>(null);
  const [tempPassword, setTempPassword] = useState("");
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const loadStudents = async () => {
    setLoadingStudents(true);
    try {
      const res = await fetch("/api/presenter/students");
      if (res.ok) {
        const data = await res.json();
        setStudents(data.students ?? []);
      }
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    if (open) {
      void loadStudents();
    }
  }, [open]);

  if (!open) return null;

  const handlePasswordReset = async (studentId: number) => {
    if (tempPassword.length < 6) return;
    const res = await fetch("/api/presenter/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, newPassword: tempPassword }),
    });
    if (res.ok) {
      setResetNotice("Password updated!");
      setResetStudentId(null);
      setTempPassword("");
      setTimeout(() => setResetNotice(null), 3000);
    }
  };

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
                Changes sync automatically to all connected students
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
          {/* Quick Bulk Controls */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void onPresenterAction("unlock_all")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#46D369]/20 px-3.5 py-2 text-xs font-bold text-[#46D369] transition hover:bg-[#46D369]/30"
            >
              <Unlock className="h-3.5 w-3.5" />
              Unlock Everything (Episodes + Diagrams)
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

          {/* Per-Episode Locks */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Episode & Solution Diagram Locks
            </h3>

            {VERSION_EPISODES.map((ep) => {
              const epOpen = workshop.unlockedEpisodes.includes(ep.id);
              const diagOpen = workshop.unlockedDiagrams.includes(ep.id);
              const isLockedBase = ep.id === "v0";

              return (
                <div
                  key={ep.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#1d1d1d] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="text-sm font-bold text-white">
                      {ep.code} — {ep.title}
                    </div>
                    <div className="text-xs text-zinc-400">
                      Episode: {epOpen ? "Unlocked" : "Locked"} · Diagrams:{" "}
                      {diagOpen ? "Visible" : "Hidden"}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isLockedBase}
                      onClick={() => void onPresenterAction("toggle_episode", ep.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition ${
                        isLockedBase
                          ? "cursor-default bg-white/10 text-zinc-400"
                          : epOpen
                            ? "bg-[#46D369]/20 text-[#46D369] hover:bg-[#46D369]/30"
                            : "bg-[#E50914] text-white hover:bg-[#f6121d]"
                      }`}
                    >
                      {epOpen ? (
                        <Unlock className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {isLockedBase ? "Always Open" : epOpen ? "Open" : "Unlock"}
                    </button>

                    <button
                      type="button"
                      onClick={() => void onPresenterAction("toggle_diagram", ep.id)}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold transition ${
                        diagOpen
                          ? "border-[#46D369]/40 bg-[#46D369]/15 text-[#46D369]"
                          : "border-white/15 bg-[#141414] text-zinc-300 hover:border-white/35"
                      }`}
                    >
                      {diagOpen ? (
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

          {/* Live Class Pulse */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-400">
                <Users className="h-4 w-4 text-[#E50914]" />
                Connected Students ({students.length})
              </h3>
              <button
                type="button"
                onClick={() => void loadStudents()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-300 hover:text-white"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingStudents ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>

            {resetNotice && (
              <div className="rounded-lg border border-[#46D369]/40 bg-[#46D369]/15 px-3 py-2 text-xs font-semibold text-[#46D369]">
                {resetNotice}
              </div>
            )}

            {students.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#1c1c1c] p-5 text-center text-xs text-zinc-400">
                No student accounts signed up yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {students.map((student) => (
                  <div
                    key={student.id}
                    className="rounded-xl border border-white/10 bg-[#1c1c1c] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white">
                          {student.name}
                        </div>
                        <div className="text-xs text-zinc-400">{student.email}</div>
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="rounded bg-white/10 px-2 py-0.5 font-semibold text-zinc-200">
                          {student.readTopicsCount} topics
                        </span>
                        <span className="rounded bg-[#E50914]/20 px-2 py-0.5 font-semibold text-[#ff737b]">
                          {Object.keys(student.quizzes).length}/4 quizzes
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setResetStudentId((prev) =>
                              prev === student.id ? null : student.id,
                            )
                          }
                          title="Reset student password"
                          className="rounded border border-white/15 p-1 text-zinc-300 hover:border-white/35 hover:text-white"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {resetStudentId === student.id && (
                      <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">
                        <input
                          type="text"
                          value={tempPassword}
                          onChange={(e) => setTempPassword(e.target.value)}
                          placeholder="New temp password (min 6)"
                          className="flex-1 rounded-md border border-white/15 bg-[#121212] px-2.5 py-1.5 text-xs text-white focus:border-[#E50914] focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={tempPassword.length < 6}
                          onClick={() => void handlePasswordReset(student.id)}
                          className="rounded-md bg-[#E50914] px-3 py-1.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Save
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
