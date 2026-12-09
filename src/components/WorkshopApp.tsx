"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Link2,
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
  Unlock,
  User,
  Vote,
} from "lucide-react";
import {
  ALL_EPISODE_IDS,
  VERSION_EPISODES,
  type EpisodeId,
  type VersionEpisodeId,
} from "@/data/workshopContent";
import type { LabGuideId } from "@/data/labGuides";
import type { PublicWorkshopState, UserProgressBundle } from "@/lib/workshopRepo";
import AuthModal, { type AuthUser } from "./AuthModal";
import EpisodeView from "./EpisodeView";
import HeroSection from "./HeroSection";
import LabGuideView from "./LabGuideView";
import PresenterDrawer from "./PresenterDrawer";

interface WorkshopAppProps {
  initialUser: AuthUser | null;
  initialWorkshop: PublicWorkshopState;
  initialProgress: UserProgressBundle | null;
  dbConfigured: boolean;
}

const DEFAULT_PROGRESS: UserProgressBundle = {
  readTopics: [],
  completedEpisodes: [],
  episodeSummaries: {},
  lastEpisode: "intro",
  quizzes: {},
};

export default function WorkshopApp({
  initialUser,
  initialWorkshop,
  initialProgress,
  dbConfigured,
}: WorkshopAppProps) {
  const [user, setUser] = useState<AuthUser | null>(initialUser);
  const [workshop, setWorkshop] = useState<PublicWorkshopState>(initialWorkshop);
  const [progress, setProgress] = useState<UserProgressBundle>(
    initialProgress ?? DEFAULT_PROGRESS,
  );
  const [activeEpisode, setActiveEpisode] = useState<EpisodeId>(
    (initialProgress?.lastEpisode as EpisodeId) || "intro",
  );
  const [activeGuide, setActiveGuide] = useState<LabGuideId | null>(null);
  const [showHeroOnly, setShowHeroOnly] = useState<boolean>(!initialUser);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [presenterOpen, setPresenterOpen] = useState(false);
  const [presenterActionError, setPresenterActionError] = useState<string | null>(null);
  const [unlockToast, setUnlockToast] = useState<string | null>(null);
  const prevUnlockedRef = useRef<string[]>(initialWorkshop.unlockedEpisodes);

  // Poll global workshop state every 5 seconds so speaker unlocks propagate live to students
  useEffect(() => {
    if (!user || !dbConfigured) return;

    const timer = setInterval(async () => {
      try {
        const res = await fetch("/api/workshop/state", { cache: "no-store" });
        if (!res.ok) return;
        const latest = (await res.json()) as PublicWorkshopState;

        const newlyUnlocked = latest.unlockedEpisodes.filter(
          (ep) => !prevUnlockedRef.current.includes(ep),
        );
        if (newlyUnlocked.length > 0) {
          const epMeta = VERSION_EPISODES.find((v) => v.id === newlyUnlocked[0]);
          setUnlockToast(
            epMeta
              ? `New Episode Unlocked: ${epMeta.code} — ${epMeta.title}!`
              : "New workshop episode unlocked!",
          );
          setTimeout(() => setUnlockToast(null), 5000);
        }

        prevUnlockedRef.current = latest.unlockedEpisodes;
        setWorkshop(latest);
      } catch {
        // Ignore transient network hiccups
      }
    }, 5000);

    return () => clearInterval(timer);
  }, [user, dbConfigured]);

  const handleSelectGuide = (guideId: LabGuideId) => {
    setActiveGuide(guideId);
    setShowHeroOnly(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectEpisode = async (epId: EpisodeId) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setActiveGuide(null);
    setShowHeroOnly(false);
    setActiveEpisode(epId);
    window.scrollTo({ top: 0, behavior: "smooth" });

    const canAccess =
      user.role === "presenter" || workshop.unlockedEpisodes.includes(epId);
    if (!canAccess) return;

    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lastEpisode: epId }),
      });
    } catch {
      // Best-effort sync
    }
  };

  const handleToggleTopicRead = async (topicId: string) => {
    if (!user) return;
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toggleTopicId: topicId }),
    });
    if (res.ok) {
      const data = await res.json();
      setProgress(data.progress);
    }
  };

  const handleSubmitQuiz = async (
    episodeId: string,
    answers: Record<string, number>,
  ) => {
    const res = await fetch("/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ episode: episodeId, answers }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Unable to submit your answers.");
    }
    setProgress(data.progress);
  };

  const handleSaveEpisodeSummary = async (
    episodeId: VersionEpisodeId,
    text: string,
  ) => {
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ episodeSummary: { episodeId, text } }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || "Unable to save your summary.");
    }
    const data = (await res.json()) as { progress: UserProgressBundle };
    setProgress(data.progress);
  };

  const handlePresenterAction = async (
    action: "toggle_episode" | "toggle_diagram" | "unlock_all" | "reset_to_v0",
    episode?: VersionEpisodeId,
  ) => {
    setPresenterActionError(null);
    try {
      const res = await fetch("/api/presenter/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, episode }),
      });
      const data = (await res.json()) as {
        error?: string;
        workshop?: PublicWorkshopState;
      };
      if (!res.ok) {
        setPresenterActionError(data.error || "Unable to update workshop access.");
        return;
      }
      if (!data.workshop) {
        throw new Error("The server returned no updated workshop state.");
      }
      prevUnlockedRef.current = data.workshop.unlockedEpisodes;
      setWorkshop(data.workshop);
    } catch (error) {
      setPresenterActionError(
        error instanceof Error ? error.message : "Unable to update workshop access.",
      );
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setProgress(DEFAULT_PROGRESS);
    setActiveGuide(null);
    setShowHeroOnly(true);
    setPresenterOpen(false);
  };

  const isPresenter = user?.role === "presenter";

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      {/* Top Sticky Netflix Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#141414]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => {
              setActiveGuide(null);
              setShowHeroOnly(true);
            }}
            className="flex items-center gap-2 text-left"
          >
            <span className="text-lg font-black tracking-tight text-[#E50914] sm:text-xl">
              SYSTEM
            </span>
            <span className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
              DESIGN
            </span>
          </button>

          {/* Episode Pill Rail */}
          <nav className="flex flex-wrap items-center gap-1.5">
            {ALL_EPISODE_IDS.map((epId) => {
              const isUnlocked =
                isPresenter || workshop.unlockedEpisodes.includes(epId);
              const isCurrent = !showHeroOnly && activeGuide === null && activeEpisode === epId;
              const label = epId === "intro" ? "Intro" : epId.toUpperCase();

              return (
                <button
                  key={epId}
                  type="button"
                  onClick={() => void handleSelectEpisode(epId)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-bold transition ${
                    isCurrent
                      ? "bg-[#E50914] text-white"
                      : isUnlocked
                        ? "bg-white/10 text-zinc-200 hover:bg-white/20"
                        : "bg-white/5 text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {epId !== "intro" &&
                    (isUnlocked ? (
                      <Unlock className="h-3 w-3 text-[#46D369]" />
                    ) : (
                      <Lock className="h-3 w-3" />
                    ))}
                  {label}
                </button>
              );
            })}

            <span className="mx-1 hidden h-4 w-px bg-white/15 sm:inline-block" />

            <button
              type="button"
              onClick={() => handleSelectGuide("url")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-bold transition ${
                activeGuide === "url"
                  ? "bg-sky-500 text-slate-950"
                  : "border border-sky-400/25 bg-sky-400/10 text-sky-200 hover:bg-sky-400/20"
              }`}
            >
              <Link2 className="h-3 w-3" />
              URL Guide
            </button>

            <button
              type="button"
              onClick={() => handleSelectGuide("voting")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-bold transition ${
                activeGuide === "voting"
                  ? "bg-sky-500 text-slate-950"
                  : "border border-sky-400/25 bg-sky-400/10 text-sky-200 hover:bg-sky-400/20"
              }`}
            >
              <Vote className="h-3 w-3" />
              Voting Guide
            </button>
          </nav>

          {/* User / Presenter Actions */}
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {isPresenter && (
                  <>
                    <Link
                      href="/presenter/students"
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#1c1c1c] px-3 py-1.5 text-xs font-bold text-zinc-200 transition hover:border-white/35 hover:text-white"
                    >
                      <BarChart3 className="h-3.5 w-3.5" />
                      Quiz Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPresenterOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E50914]/60 bg-[#E50914]/15 px-3 py-1.5 text-xs font-bold text-[#ff737b] transition hover:bg-[#E50914] hover:text-white"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Presenter
                    </button>
                  </>
                )}

                <div className="hidden items-center gap-1.5 rounded-md border border-white/10 bg-[#1c1c1c] px-2.5 py-1.5 text-xs text-zinc-200 sm:inline-flex">
                  <User className="h-3.5 w-3.5 text-[#E50914]" />
                  <span>{user.name}</span>
                </div>

                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  title="Log out"
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#1c1c1c] px-2.5 py-1.5 text-xs font-semibold text-zinc-300 transition hover:border-white/30 hover:text-white"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="rounded-md bg-[#E50914] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#f6121d]"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Live Unlock Notification Toast */}
      {unlockToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border border-[#46D369]/50 bg-[#181818] px-4 py-3 text-sm font-bold text-white shadow-2xl">
          <Sparkles className="h-4 w-4 text-[#46D369]" />
          <span>{unlockToast}</span>
        </div>
      )}

      {/* Main Content */}
      {activeGuide ? (
        <LabGuideView
          guideId={activeGuide}
          onSelectGuide={handleSelectGuide}
          onBackHome={() => {
            setActiveGuide(null);
            setShowHeroOnly(true);
          }}
        />
      ) : showHeroOnly || !user ? (
        <HeroSection
          unlockedEpisodes={
            isPresenter ? ALL_EPISODE_IDS : workshop.unlockedEpisodes
          }
          isAuthenticated={Boolean(user)}
          userName={user?.name}
          onPrimaryAction={() => {
            if (!user) {
              setAuthModalOpen(true);
            } else {
              setActiveGuide(null);
              setShowHeroOnly(false);
            }
          }}
          onSelectEpisode={(epId) => void handleSelectEpisode(epId)}
          onSelectGuide={handleSelectGuide}
        />
      ) : (
        <EpisodeView
          activeEpisode={activeEpisode}
          workshop={workshop}
          progress={progress}
          isPresenter={isPresenter}
          onSelectEpisode={(epId) => void handleSelectEpisode(epId)}
          onToggleTopicRead={(topicId) => void handleToggleTopicRead(topicId)}
          onSubmitQuiz={handleSubmitQuiz}
          onSaveEpisodeSummary={handleSaveEpisodeSummary}
          onPresenterAction={handlePresenterAction}
        />
      )}

      <AuthModal
        open={authModalOpen}
        dbConfigured={dbConfigured}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={({ user: nextUser, workshop: nextWorkshop, progress: nextProgress }) => {
          setUser(nextUser);
          prevUnlockedRef.current = nextWorkshop.unlockedEpisodes;
          setWorkshop(nextWorkshop);
          setProgress(nextProgress);
          setActiveEpisode((nextProgress.lastEpisode as EpisodeId) || "intro");
          setShowHeroOnly(false);
        }}
      />

      {isPresenter && (
        <PresenterDrawer
          open={presenterOpen}
          workshop={workshop}
          actionError={presenterActionError}
          onClose={() => setPresenterOpen(false)}
          onPresenterAction={handlePresenterAction}
        />
      )}
    </div>
  );
}
