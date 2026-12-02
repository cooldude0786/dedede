"use client";

import {
  Activity,
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  ExternalLink,
  Lock,
  MessageSquareQuote,
  PencilRuler,
  Play,
  Terminal,
  Unlock,
} from "lucide-react";
import {
  OPENING_CHAPTER,
  VERSION_EPISODES,
  type EpisodeId,
  type VersionEpisodeId,
} from "@/data/workshopContent";
import type { PublicWorkshopState, UserProgressBundle } from "@/lib/workshopRepo";
import DiagramStage from "./DiagramStage";
import EpisodeSummary from "./EpisodeSummary";
import QuizPanel from "./QuizPanel";
import TopicCard from "./TopicCard";

interface EpisodeViewProps {
  activeEpisode: EpisodeId;
  workshop: PublicWorkshopState;
  progress: UserProgressBundle;
  isPresenter: boolean;
  onSelectEpisode: (episode: EpisodeId) => void;
  onToggleTopicRead: (topicId: string) => void;
  onSubmitQuiz: (
    episodeId: string,
    answers: Record<string, number>,
  ) => Promise<void>;
  onSaveEpisodeSummary: (
    episodeId: VersionEpisodeId,
    text: string,
  ) => Promise<void>;
  onPresenterAction: (
    action: "toggle_episode" | "toggle_diagram",
    episode: VersionEpisodeId,
  ) => Promise<void>;
}

export default function EpisodeView({
  activeEpisode,
  workshop,
  progress,
  isPresenter,
  onSelectEpisode,
  onToggleTopicRead,
  onSubmitQuiz,
  onSaveEpisodeSummary,
  onPresenterAction,
}: EpisodeViewProps) {
  if (activeEpisode === "intro") {
    return (
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E50914]/35 bg-gradient-to-br from-[#201213] via-[#181818] to-[#141414] p-6 sm:p-9">
          <div className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
            Chapter 0 · Opening Story
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-4xl">
            {OPENING_CHAPTER.title}
          </h2>
          <p className="mt-2 text-sm text-zinc-300 sm:text-base">
            {OPENING_CHAPTER.subtitle}
          </p>
        </div>

        <div className="space-y-5">
          {OPENING_CHAPTER.storyBlocks.map((block) => (
            <div
              key={block.heading}
              className="rounded-2xl border border-white/10 bg-[#181818] p-6"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                {block.label}
              </div>
              <h3 className="mt-1.5 text-xl font-bold text-white">{block.heading}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {block.body}
              </p>

              {block.promptQuestion && (
                <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
                    <MessageSquareQuote className="h-4 w-4" />
                    Think About It
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-amber-100">
                    {block.promptQuestion}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OPENING_CHAPTER.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-xl border border-white/10 bg-[#1a1a1a] p-4"
            >
              <div className="text-sm font-bold text-white">{pillar.title}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                {pillar.text}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onSelectEpisode("v0")}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-6 py-3.5 text-sm font-bold text-white shadow-[0_0_24px_rgba(229,9,20,0.4)] transition hover:bg-[#f6121d]"
          >
            <Play className="h-4 w-4 fill-current" />
            Enter Episode 1: V0 Basic Flow
          </button>
        </div>
      </div>
    );
  }

  const episode = VERSION_EPISODES.find((ep) => ep.id === activeEpisode);
  if (!episode) return null;

  const isEpisodeUnlocked =
    isPresenter || workshop.unlockedEpisodes.includes(episode.id);
  const areDiagramsUnlocked = workshop.unlockedDiagrams.includes(episode.id);
  const nextEpisode = VERSION_EPISODES.find(
    (ep) => ep.episodeNumber === episode.episodeNumber + 1,
  );
  const isNextUnlocked =
    nextEpisode && workshop.unlockedEpisodes.includes(nextEpisode.id);

  if (!isEpisodeUnlocked) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-2xl border border-white/15 bg-[#181818] p-8 sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#E50914]/40 bg-[#E50914]/15 text-[#E50914]">
            <Lock className="h-7 w-7" />
          </div>
          <div className="mt-4 text-xs font-bold uppercase tracking-widest text-[#E50914]">
            {episode.code} · Locked Episode
          </div>
          <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            {episode.title}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-zinc-400">
            This episode is currently locked so everyone stays together on the same design
            step. It will unlock automatically as soon as your workshop speaker reveals{" "}
            <strong className="text-white">{episode.code}</strong>!
          </p>
        </div>
      </div>
    );
  }

  const readCount = episode.topics.filter((t) =>
    progress.readTopics.includes(t.id),
  ).length;

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      {/* Episode Header & Story Hook */}
      <div className="rounded-2xl border border-[#E50914]/35 bg-gradient-to-br from-[#211214] via-[#181818] to-[#141414] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full border border-[#E50914]/40 bg-[#E50914]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ff737b]">
            {episode.durationBadge}
          </span>
          <span className="text-xs font-medium text-zinc-400">
            {readCount}/{episode.topics.length} topics read
          </span>
        </div>

        <h2 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
          {episode.code} — {episode.title}
        </h2>
        <p className="mt-2 text-sm text-zinc-300 sm:text-base">{episode.subtitle}</p>

        <div className="mt-6 rounded-xl border border-white/10 bg-black/35 p-5">
          <div className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
            Why Are We Here? (Story)
          </div>
          <h3 className="mt-1 text-lg font-bold text-white">
            {episode.storyHook.heading}
          </h3>
          <div className="mt-2.5 space-y-2.5 text-sm leading-relaxed text-zinc-300">
            {episode.storyHook.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300">
              <MessageSquareQuote className="h-4 w-4" />
              Discussion Prompt
            </div>
            <p className="mt-1 text-sm font-medium text-amber-100">
              {episode.storyHook.askRoom}
            </p>
          </div>
        </div>
      </div>

      {/* Topics Covered (Description + Pros + Cons) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E50914]">
              <BookOpen className="h-4 w-4" />
              Core Concepts
            </div>
            <h3 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
              Topics Covered (Description · Pros · Cons)
            </h3>
          </div>
          <span className="text-xs text-zinc-400">
            Click any topic to open its guided theme slideshow
          </span>
        </div>

        <div className="space-y-3">
          {episode.topics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              isRead={progress.readTopics.includes(topic.id)}
              onToggleRead={onToggleTopicRead}
            />
          ))}
        </div>
      </section>

      {/* Mapping to URL Shortener */}
      <section className="space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E50914]">
            <Compass className="h-4 w-4" />
            Put It Into Practice
          </div>
          <h3 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
            {episode.mappingTitle}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {episode.mappings.map((row) => (
            <div
              key={row.area}
              className="rounded-xl border border-white/10 bg-[#181818] p-5"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-[#46D369]">
                {row.area}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-200">
                {row.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Student Drawing Challenge */}
      <section className="rounded-2xl border border-dashed border-[#E50914]/50 bg-[#191414] p-6">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E50914]">
          <PencilRuler className="h-4 w-4" />
          Hands-On Task
        </div>
        <h3 className="mt-1 text-xl font-extrabold text-white">
          {episode.assignment.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-200 sm:text-base">
          {episode.assignment.prompt}
        </p>

        <ul className="mt-4 space-y-2 text-xs text-zinc-300 sm:text-sm">
          {episode.assignment.checklist.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#46D369]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Solution Diagrams (Presenter-Controlled Reveal) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E50914]">
              <Eye className="h-4 w-4" />
              Interactive 3D Solution Flow
            </div>
            <h3 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
              {episode.code} Architecture Diagrams
            </h3>
          </div>

          {isPresenter && (
            <button
              type="button"
              onClick={() => onPresenterAction("toggle_diagram", episode.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold transition ${
                areDiagramsUnlocked
                  ? "border-[#46D369]/50 bg-[#46D369]/15 text-[#46D369]"
                  : "border-[#E50914] bg-[#E50914] text-white hover:bg-[#f6121d]"
              }`}
            >
              {areDiagramsUnlocked ? (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  Diagrams Visible to Students (Click to Hide)
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  Reveal {episode.code} Diagrams to Students
                </>
              )}
            </button>
          )}
        </div>

        {areDiagramsUnlocked ? (
          <DiagramStage diagrams={episode.diagrams} />
        ) : (
          <div className="rounded-2xl border border-white/10 bg-[#181818] p-8 text-center">
            <Lock className="mx-auto h-8 w-8 text-zinc-500" />
            <h4 className="mt-3 text-base font-bold text-white">
              Solution Diagrams Hidden While You Draw
            </h4>
            <p className="mx-auto mt-1.5 max-w-md text-xs text-zinc-400 sm:text-sm">
              Sketch your own boxes and arrows first! Once the room finishes drawing, your
              speaker will reveal the interactive 3D solution here.
            </p>
          </div>
        )}
      </section>

      {/* Episode Quiz */}
      <QuizPanel
        episodeId={episode.id}
        questions={episode.quiz}
        savedAttempt={progress.quizzes[episode.id]}
        onSubmitQuiz={onSubmitQuiz}
      />

      {episode.practicalLab && (
        <section className="space-y-5 rounded-2xl border border-sky-400/25 bg-gradient-to-br from-sky-400/[0.08] via-[#181818] to-[#141414] p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
                <Activity className="h-4 w-4" />
                Hands-on local lab
              </div>
              <h3 className="mt-1 text-xl font-extrabold text-white sm:text-2xl">
                {episode.practicalLab.title}
              </h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-300">
                {episode.practicalLab.description}
              </p>
            </div>
            <a
              href={episode.practicalLab.dashboardUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-sky-300/30 bg-sky-300/10 px-4 py-2.5 text-sm font-bold text-sky-200 transition hover:bg-sky-300/20"
            >
              Open Grafana
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          <div className="rounded-xl border border-white/10 bg-black/20 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300">
              Before you start
            </h4>
            <ul className="mt-2 grid gap-2 text-sm text-zinc-300 sm:grid-cols-2">
              {episode.practicalLab.prerequisites.map((prerequisite) => (
                <li key={prerequisite} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                  <span>{prerequisite}</span>
                </li>
              ))}
            </ul>
          </div>

          {episode.practicalLab.typicalFlow && (
            <div className="rounded-xl border border-sky-300/20 bg-sky-300/[0.04] p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-sky-200">
                Typical flow
              </h4>
              <ol className="mt-2 flex flex-wrap gap-2">
                {episode.practicalLab.typicalFlow.map((command, index) => (
                  <li
                    key={command}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2"
                  >
                    <span className="text-[10px] font-bold text-sky-300">
                      {index + 1}
                    </span>
                    <code className="font-mono text-xs text-zinc-100">{command}</code>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="grid gap-3 lg:grid-cols-2">
            {episode.practicalLab.commands.map((item) => (
              <article
                key={item.command}
                className={`rounded-xl border p-4 ${
                  item.kind === "stop"
                    ? "border-amber-400/20 bg-amber-400/[0.04]"
                    : item.kind === "test"
                      ? "border-[#E50914]/25 bg-[#E50914]/[0.04]"
                      : "border-white/10 bg-[#181818]"
                }`}
              >
                <h4 className="text-sm font-bold text-white">{item.label}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {item.description}
                </p>
                <div className="mt-3 flex items-center gap-2 overflow-x-auto rounded-lg border border-white/10 bg-black/40 px-3 py-2.5">
                  <Terminal className="h-4 w-4 shrink-0 text-zinc-500" />
                  <code className="whitespace-nowrap font-mono text-xs text-zinc-100 sm:text-sm">
                    {item.command}
                  </code>
                </div>
              </article>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-black/20 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
                What to watch in Grafana
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-zinc-300">
                {episode.practicalLab.dashboardSignals.map((signal) => (
                  <li key={signal}>• {signal}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-200">
                Discuss after the run
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-zinc-300">
                {episode.practicalLab.reflectionQuestions.map((question) => (
                  <li key={question}>• {question}</li>
                ))}
              </ul>
            </div>
          </div>

          <p className="rounded-lg border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-xs leading-relaxed text-amber-100/80">
            {episode.practicalLab.localOnlyNote}
          </p>
        </section>
      )}

      <EpisodeSummary
        key={episode.id}
        episodeId={episode.id}
        savedSummary={progress.episodeSummaries[episode.id] ?? ""}
        onSave={onSaveEpisodeSummary}
      />

      {/* Takeaway + Next Episode Transition */}
      <div className="rounded-2xl border border-white/15 bg-[#1a1a1a] p-6">
        <div className="text-xs font-bold uppercase tracking-wider text-[#46D369]">
          Episode Takeaway
        </div>
        <p className="mt-1.5 text-base font-semibold text-white">{episode.takeaway}</p>

        {nextEpisode && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span className="text-xs text-zinc-400 sm:text-sm">
              Up Next: <strong className="text-white">{nextEpisode.code}</strong> —{" "}
              {nextEpisode.title}
            </span>

            <div className="flex flex-wrap items-center gap-2.5">
              {isPresenter && !isNextUnlocked && (
                <button
                  type="button"
                  onClick={() => onPresenterAction("toggle_episode", nextEpisode.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#f6121d]"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  Unlock {nextEpisode.code} for Class
                </button>
              )}

              {isNextUnlocked && (
                <button
                  type="button"
                  onClick={() => onSelectEpisode(nextEpisode.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#f6121d]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Continue to {nextEpisode.code}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
