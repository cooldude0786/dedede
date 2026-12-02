"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Play,
  ThumbsUp,
  X,
} from "lucide-react";
import type { TopicItem } from "@/data/workshopContent";
import TopicLessonDiagram from "./TopicLessonDiagram";

interface TopicCardProps {
  topic: TopicItem;
  isRead: boolean;
  onToggleRead: (topicId: string) => void;
}

export default function TopicCard({ topic, isRead, onToggleRead }: TopicCardProps) {
  const [lessonOpen, setLessonOpen] = useState(false);
  const [page, setPage] = useState<"details" | "lesson">("details");
  const [slideIndex, setSlideIndex] = useState(0);

  const themes =
    topic.lessonThemes ??
    [
      {
        title: `Understanding ${topic.title}`,
        description: topic.description,
        usage: `Use this concept when deciding how ${topic.tagline
          .toLowerCase()
          .replace(/\.$/, "")} affects the system.`,
        pros: topic.pros,
        takeaway: `${topic.title} helps you explain why the system is designed this way and what trade-off is being made.`,
      },
      {
        title: "When It Is Used",
        description:
          "Apply this idea while tracing a user request, identifying a system responsibility, or choosing the next component in the architecture.",
        usage: topic.tagline,
        takeaway: "Trace the request before choosing a component, because every box and arrow has a responsibility.",
      },
      {
        title: "Pros & Trade-offs",
        description:
          "No system-design choice is only beneficial. Compare what becomes easier with what becomes harder or more expensive.",
        pros: topic.pros,
        cons: topic.cons,
        takeaway: "A strong design decision explains both the benefit and the cost.",
      },
      {
        title: "Applying It to the URL Shortener",
        description:
          "Ask how this concept changes the short-link creation flow or the redirect lookup flow in the current episode.",
        usage:
          "Use the concept to explain which component handles the request, where the mapping lives, and what happens when a link does not exist.",
        takeaway: `The goal is to connect ${topic.title} to a concrete URL Shortener decision, not merely repeat a definition.`,
      },
    ];

  useEffect(() => {
    if (!lessonOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLessonOpen(false);
      if (page === "lesson" && event.key === "ArrowRight") {
        setSlideIndex((current) => Math.min(current + 1, themes.length - 1));
      }
      if (page === "lesson" && event.key === "ArrowLeft") {
        setSlideIndex((current) => Math.max(current - 1, 0));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lessonOpen, page, themes.length]);

  const slide = themes[slideIndex];

  return (
    <>
      <article className="rounded-xl border border-white/10 bg-[#181818] transition hover:border-white/25">
        <button
          type="button"
          onClick={() => {
            setSlideIndex(0);
            setPage("details");
            setLessonOpen(true);
          }}
          className="flex w-full items-center justify-between gap-4 p-4 text-left sm:p-5"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h4 className="text-base font-bold text-white sm:text-lg">{topic.title}</h4>
              {isRead && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#46D369]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#46D369]">
                  <CheckCircle2 className="h-3 w-3" />
                  Read
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-zinc-400 sm:text-sm">{topic.tagline}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#E50914]/50 bg-[#E50914]/15 px-3 py-2 text-xs font-bold text-[#ff737b]">
            <Play className="h-3.5 w-3.5 fill-current" />
            Open Lesson
          </span>
        </button>
      </article>

      {lessonOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${topic.title} lesson`}
          className="fixed inset-0 z-[60] overflow-y-auto bg-[#141414] text-white"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#141414]/90 px-5 py-3 backdrop-blur-xl sm:px-10">
            <div className="flex items-center gap-2 text-sm font-black tracking-tight">
              <span className="text-[#E50914]">SYSTEM</span>
              <span>DESIGN</span>
              <span className="ml-2 hidden text-xs font-medium text-zinc-500 sm:inline">
                CORE CONCEPT
              </span>
            </div>
            <div className="flex items-center gap-3">
              {page === "lesson" && (
                <button
                  type="button"
                  onClick={() => setPage("details")}
                  className="rounded-md px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-white/10 hover:text-white"
                >
                  Lesson overview
                </button>
              )}
              <button
                type="button"
                onClick={() => setLessonOpen(false)}
                aria-label="Back to episode"
                className="inline-flex items-center gap-2 rounded-md border border-white/15 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
              >
                <X className="h-4 w-4" />
                <span className="hidden sm:inline">Back to episode</span>
              </button>
            </div>
          </div>

          {page === "details" ? (
            <main>
              <section className="relative isolate min-h-[480px] overflow-hidden border-b border-white/10 sm:min-h-[560px]">
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_38%,rgba(229,9,20,0.27),transparent_38%),radial-gradient(ellipse_at_62%_72%,rgba(100,30,35,0.22),transparent_45%),linear-gradient(110deg,#141414_15%,rgba(20,20,20,0.92)_48%,rgba(20,20,20,0.3)_100%)]" />
                <div className="absolute inset-y-0 right-0 -z-10 hidden w-[55%] items-center justify-center overflow-hidden lg:flex">
                  <div className="relative h-[360px] w-[520px]">
                    <div className="absolute left-[8%] top-[43%] h-4 w-4 rounded-full bg-sky-300 shadow-[0_0_35px_12px_rgba(56,189,248,0.35)]" />
                    <div className="absolute left-[47%] top-[25%] h-5 w-5 rounded-md bg-[#E50914] shadow-[0_0_45px_15px_rgba(229,9,20,0.4)]" />
                    <div className="absolute right-[9%] top-[43%] h-6 w-6 rounded-full border-2 border-blue-300 bg-blue-500/50 shadow-[0_0_40px_12px_rgba(59,130,246,0.35)]" />
                    <div className="absolute left-[14%] top-[45%] h-px w-[34%] origin-left rotate-[-13deg] bg-gradient-to-r from-sky-300/80 to-red-500/70" />
                    <div className="absolute left-[51%] top-[29%] h-px w-[34%] origin-left rotate-[13deg] bg-gradient-to-r from-red-500/80 to-blue-300/70" />
                    <div className="absolute left-[8%] top-[70%] rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-xs text-zinc-300 backdrop-blur">
                      CLIENT
                    </div>
                    <div className="absolute left-[39%] top-[3%] rounded-lg border border-[#E50914]/40 bg-black/45 px-3 py-2 text-xs text-zinc-200 backdrop-blur">
                      BACKEND / API
                    </div>
                    <div className="absolute right-[0%] top-[70%] rounded-lg border border-white/10 bg-black/35 px-3 py-2 text-xs text-zinc-300 backdrop-blur">
                      DATABASE
                    </div>
                    <div className="absolute left-[32%] top-[46%] h-24 w-24 rounded-full border border-white/10 bg-white/[0.02] blur-xl" />
                  </div>
                </div>

                <div className="mx-auto flex min-h-[480px] max-w-7xl items-end px-5 pb-12 pt-16 sm:min-h-[560px] sm:px-10 sm:pb-16 lg:items-center">
                  <div className="max-w-2xl">
                    <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#ff737b]">
                      <span className="rounded border border-[#E50914]/40 bg-[#E50914]/15 px-2 py-1">
                        Guided Lesson
                      </span>
                      <span className="text-zinc-500">•</span>
                      <span>{themes.length} themes</span>
                      {isRead && (
                        <>
                          <span className="text-zinc-500">•</span>
                          <span className="inline-flex items-center gap-1 text-[#46D369]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Completed
                          </span>
                        </>
                      )}
                    </div>
                    <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl">
                      {topic.title}
                    </h1>
                    <p className="mt-4 text-base font-semibold text-zinc-300 sm:text-lg">
                      {topic.tagline}
                    </p>
                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                      {topic.description}
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSlideIndex(0);
                          setPage("lesson");
                        }}
                        className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-extrabold text-black transition hover:bg-zinc-200"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        {isRead ? "Watch Again" : "Start Learning"}
                      </button>
                      {isRead && (
                        <span className="inline-flex items-center gap-2 rounded-md bg-white/15 px-4 py-3 text-sm font-bold text-white">
                          <CheckCircle2 className="h-4 w-4 text-[#46D369]" />
                          Lesson Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              <section className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
                <div>
                  <div className="mb-4 flex items-end justify-between gap-4">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
                        Lesson chapters
                      </div>
                      <h2 className="mt-1 text-2xl font-extrabold">What you&apos;ll learn</h2>
                    </div>
                    <span className="text-xs text-zinc-500">
                      {themes.length} themes
                    </span>
                  </div>
                  <div className="overflow-hidden rounded-xl border border-white/10 bg-[#1b1b1b]">
                    {themes.map((theme, index) => (
                      <button
                        key={theme.title}
                        type="button"
                        onClick={() => {
                          setSlideIndex(index);
                          setPage("lesson");
                        }}
                        className="group flex w-full items-center gap-4 border-b border-white/10 px-4 py-4 text-left last:border-0 hover:bg-white/[0.06] sm:px-5"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-zinc-300 group-hover:bg-[#E50914] group-hover:text-white">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold text-white">
                            {theme.title}
                          </span>
                          <span className="mt-1 block line-clamp-2 text-xs leading-relaxed text-zinc-400">
                            {theme.description}
                          </span>
                        </span>
                        <Play className="h-4 w-4 shrink-0 text-zinc-500 group-hover:text-white" />
                      </button>
                    ))}
                  </div>
                </div>

                <aside className="space-y-5">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
                      About this concept
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                      {topic.description}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#46D369]/20 bg-[#46D369]/5 p-4">
                    <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#46D369]">
                      What works well
                    </div>
                    <ul className="space-y-2 text-sm text-zinc-300">
                      {topic.pros.map((pro) => (
                        <li key={pro}>• {pro}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                    <div className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                      Trade-offs to consider
                    </div>
                    <ul className="space-y-2 text-sm text-zinc-300">
                      {topic.cons.map((con) => (
                        <li key={con}>• {con}</li>
                      ))}
                    </ul>
                  </div>
                </aside>
              </section>
              <section className="mx-auto max-w-7xl px-5 pb-10 sm:px-10">
                <TopicLessonDiagram diagram={topic.lessonDiagram} />
              </section>
            </main>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-10">
                <div>
                  <div className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
                    {topic.title}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-zinc-300">
                    Theme {slideIndex + 1} of {themes.length} · {slide.title}
                  </div>
                </div>
                <div className="hidden w-1/3 items-center gap-2 sm:flex">
                  {themes.map((theme, index) => (
                    <button
                      key={theme.title}
                      type="button"
                      onClick={() => setSlideIndex(index)}
                      aria-label={`Go to theme ${index + 1}: ${theme.title}`}
                      className={`h-1.5 flex-1 rounded-full transition ${
                        index <= slideIndex
                          ? "bg-[#E50914]"
                          : "bg-white/15 hover:bg-white/30"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-10 sm:py-12">
                <div className="mb-5 flex items-center gap-2 sm:hidden">
                  {themes.map((theme, index) => (
                    <button
                      key={theme.title}
                      type="button"
                      onClick={() => setSlideIndex(index)}
                      aria-label={`Go to theme ${index + 1}: ${theme.title}`}
                      className={`h-1.5 flex-1 rounded-full transition ${
                        index <= slideIndex
                          ? "bg-[#E50914]"
                          : "bg-white/15 hover:bg-white/30"
                      }`}
                    />
                  ))}
                </div>
                <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#211214] via-[#181818] to-[#141414] p-5 sm:p-9">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                    Theme {slideIndex + 1}
                  </div>
                  <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-5xl">
                    {slide.title}
                  </h2>
                  <p className="mt-5 max-w-4xl text-base leading-relaxed text-zinc-200 sm:text-xl">
                    {slide.description}
                  </p>

                  {slide.usage && (
                    <div className="mt-6 rounded-xl border border-blue-400/25 bg-blue-400/10 p-4 sm:p-5">
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-300">
                        When / Where It Is Used
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-100 sm:text-base">
                        {slide.usage}
                      </p>
                    </div>
                  )}

                  {slide.flow && slide.flow.length > 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-2">
                      {slide.flow.map((item, index) => (
                        <div key={item} className="flex items-center gap-2">
                          <div className="rounded-lg border border-white/15 bg-[#202020] px-3 py-2 text-xs font-bold text-white sm:text-sm">
                            {item}
                          </div>
                          {index < slide.flow!.length - 1 && (
                            <ArrowRight className="h-4 w-4 text-[#E50914]" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-6">
                    <TopicLessonDiagram
                      diagram={topic.lessonDiagram}
                      activeStepIndex={slideIndex}
                    />
                  </div>

                  {(slide.pros || slide.cons) && (
                    <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {slide.pros && (
                        <div className="rounded-xl border border-[#46D369]/25 bg-[#46D369]/5 p-4 sm:p-5">
                          <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#46D369]">
                            <ThumbsUp className="h-3.5 w-3.5" />
                            Pros
                          </div>
                          <ul className="space-y-2 text-sm leading-relaxed text-zinc-200">
                            {slide.pros.map((pro) => (
                              <li key={pro}>• {pro}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {slide.cons && (
                        <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 sm:p-5">
                          <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Cons & Trade-offs
                          </div>
                          <ul className="space-y-2 text-sm leading-relaxed text-zinc-200">
                            {slide.cons.map((con) => (
                              <li key={con}>• {con}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-6 rounded-xl border border-[#46D369]/30 bg-[#46D369]/10 p-4 sm:p-5">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#46D369]">
                      Key Takeaway
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-white sm:text-base">
                      {slide.takeaway}
                    </p>
                  </div>
                </div>
              </div>

              <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#141414]/95 px-5 py-4 backdrop-blur-xl sm:px-10">
                <button
                  type="button"
                  disabled={slideIndex === 0}
                  onClick={() => setSlideIndex((current) => Math.max(current - 1, 0))}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#1d1d1d] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </button>

                {slideIndex === themes.length - 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isRead) onToggleRead(topic.id);
                      setPage("details");
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#46D369]/40 bg-[#46D369]/15 px-4 py-2.5 text-sm font-bold text-[#46D369]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isRead ? "Finish Lesson" : "Mark Read & Finish"}
                  </button>
                )}

                <button
                  type="button"
                  disabled={slideIndex === themes.length - 1}
                  onClick={() =>
                    setSlideIndex((current) => Math.min(current + 1, themes.length - 1))
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
