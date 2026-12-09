"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Link2, Lock, Play, Sparkles, Terminal, Unlock, Vote } from "lucide-react";
import { VERSION_EPISODES, type EpisodeId } from "@/data/workshopContent";
import type { LabGuideId } from "@/data/labGuides";

const HeroThreeCanvas = dynamic(() => import("./three/HeroThreeCanvas"), {
  ssr: false,
});

interface HeroSectionProps {
  unlockedEpisodes: string[];
  isAuthenticated: boolean;
  userName?: string;
  onPrimaryAction: () => void;
  onSelectEpisode: (episodeId: EpisodeId) => void;
  onSelectGuide: (guideId: LabGuideId) => void;
}

const HOW_IT_WORKS = [
  { step: "01", title: "Understand", text: "Plain-English concepts with real pros & cons" },
  { step: "02", title: "Design", text: "Map each idea to the URL shortener & sketch it" },
  { step: "03", title: "Trace 3D", text: "Follow every request arrow step by step in 3D" },
  { step: "04", title: "Check", text: "Lock it in with a quick quiz as episodes unlock" },
];

export default function HeroSection({
  unlockedEpisodes,
  isAuthenticated,
  userName,
  onPrimaryAction,
  onSelectEpisode,
  onSelectGuide,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#141414]">
      {/* 3D WebGL Node Constellation */}
      <HeroThreeCanvas />

      {/* Netflix-style dark gradient vignettes */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/85 to-[#141414]/55" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-[#141414]/70" />

      <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 lg:px-8 lg:pb-16 lg:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E50914]/40 bg-[#E50914]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#ff6b73]">
            <Sparkles className="h-3.5 w-3.5" />
            Interactive System Design Workshop · V0 to V3
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            How Real Systems Grow —{" "}
            <span className="text-[#E50914]">One Problem at a Time</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            Follow one familiar app — a <strong className="text-white">URL Shortener</strong> —
            as it evolves from one server and database into load balancers, Redis caching,
            and asynchronous message queues. No buzzwords first: every new piece enters
            only when a real bottleneck demands it.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="inline-flex items-center gap-2.5 rounded-md bg-[#E50914] px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_30px_rgba(229,9,20,0.45)] transition hover:bg-[#f6121d] sm:text-base"
            >
              <Play className="h-4 w-4 fill-current" />
              {isAuthenticated
                ? `Continue Workshop${userName ? ` (${userName.split(" ")[0]})` : ""}`
                : "Sign In / Join Workshop"}
            </button>

            <span className="text-xs font-medium text-zinc-400 sm:text-sm">
              Focus: components, data flow & trade-offs — not memorizing tools.
            </span>
          </div>
        </motion.div>

        {/* 4-Step Session Strip */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="rounded-lg border border-white/10 bg-[#181818]/90 p-4 backdrop-blur-sm"
            >
              <div className="text-xs font-bold tracking-widest text-[#E50914]">
                STEP {item.step}
              </div>
              <div className="mt-1 text-sm font-bold text-white">{item.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">{item.text}</p>
            </div>
          ))}
        </div>

        {/* Netflix Episode Row Preview */}
        <div className="mt-10">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
              Season 1 · Workshop Episodes (V0 – V3)
            </h2>
            <span className="text-xs text-zinc-500">
              Unlocked live by your workshop speaker
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VERSION_EPISODES.map((ep) => {
              const isUnlocked = unlockedEpisodes.includes(ep.id);
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => onSelectEpisode(ep.id)}
                  className={`group relative flex flex-col justify-between rounded-xl border p-4 text-left transition duration-200 ${
                    isUnlocked
                      ? "border-white/15 bg-[#1a1a1a]/95 hover:-translate-y-1 hover:border-[#E50914] hover:shadow-[0_12px_30px_rgba(0,0,0,0.65)]"
                      : "border-white/10 bg-[#141414]/85 opacity-80 hover:border-white/25"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-[#E50914]/20 px-2 py-0.5 text-xs font-bold text-[#ff6b73]">
                        {ep.code}
                      </span>
                      {isUnlocked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#46D369]">
                          <Unlock className="h-3 w-3" />
                          Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400">
                          <Lock className="h-3 w-3" />
                          Locked
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-base font-bold text-white group-hover:text-[#ff6b73]">
                      {ep.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                      {ep.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-zinc-400">
                    <span>{ep.topics.length} Topics · Pros & Cons</span>
                    <span className="font-semibold text-white">
                      {isUnlocked ? "Open →" : "Locked"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hands-On Command Guides (URL Shortener & Voting System) */}
        <div className="mt-10">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
              Season 2 · Hands-On Lab Command Guides (V0 – V3)
            </h2>
            <span className="text-xs text-zinc-500">
              Step-by-step terminal commands mapped to every version
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <button
              type="button"
              onClick={() => onSelectGuide("url")}
              className="group flex flex-col justify-between rounded-xl border border-white/15 bg-[#1a1a1a]/95 p-5 text-left transition duration-200 hover:-translate-y-1 hover:border-[#E50914] hover:shadow-[0_12px_30px_rgba(0,0,0,0.65)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded bg-[#E50914]/20 px-2.5 py-0.5 text-xs font-bold text-[#ff6b73]">
                    <Link2 className="h-3.5 w-3.5" />
                    GUIDE 01 · URL SHORTENER
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300">
                    <Terminal className="h-3 w-3" />
                    V0 – V3 Commands
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-white group-hover:text-[#ff6b73]">
                  URL Shortener Step-by-Step Guide (WorkshopLoad)
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Start, check status, test /write & /r/:code redirects, verify Redis cache hits & RabbitMQ queues, and run k6 load tests for V0–V3.
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-zinc-400">
                <span>workshop-v0 .. workshop-v3</span>
                <span className="font-semibold text-white">Open Guide →</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSelectGuide("voting")}
              className="group flex flex-col justify-between rounded-xl border border-white/15 bg-[#1a1a1a]/95 p-5 text-left transition duration-200 hover:-translate-y-1 hover:border-[#E50914] hover:shadow-[0_12px_30px_rgba(0,0,0,0.65)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded bg-[#E50914]/20 px-2.5 py-0.5 text-xs font-bold text-[#ff6b73]">
                    <Vote className="h-3.5 w-3.5" />
                    GUIDE 02 · VOTING SYSTEM
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300">
                    <Terminal className="h-3 w-3" />
                    V0 – V3 Commands
                  </span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-white group-hover:text-[#ff6b73]">
                  Voting System Step-by-Step Guide
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  Start the Voting stack, test /polls, /vote & /results, inspect 5s Redis results cache & RabbitMQ vote-events consumer, and run k6 load tests for V0–V3.
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-zinc-400">
                <span>voting-v0 .. voting-v3</span>
                <span className="font-semibold text-white">Open Guide →</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
