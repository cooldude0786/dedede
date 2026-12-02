"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import type { TopicLessonDiagram as TopicLessonDiagramData } from "@/data/workshopContent";

interface TopicLessonDiagramProps {
  diagram: TopicLessonDiagramData;
  activeStepIndex?: number;
}

const KIND_LABELS: Record<
  TopicLessonDiagramData["paths"][number]["steps"][number]["kind"],
  string
> = {
  client: "Client",
  service: "Service",
  data: "Data",
  platform: "Platform",
  process: "Process",
};

const KIND_STYLES: Record<
  TopicLessonDiagramData["paths"][number]["steps"][number]["kind"],
  string
> = {
  client: "border-sky-400/30 bg-sky-400/10 text-sky-200",
  service: "border-red-400/30 bg-red-400/10 text-red-200",
  data: "border-blue-400/30 bg-blue-400/10 text-blue-200",
  platform: "border-violet-400/30 bg-violet-400/10 text-violet-200",
  process: "border-amber-400/30 bg-amber-400/10 text-amber-200",
};

export default function TopicLessonDiagram({
  diagram,
  activeStepIndex,
}: TopicLessonDiagramProps) {
  return (
    <section
      aria-label={diagram.title}
      className="rounded-2xl border border-white/10 bg-[#101010] p-4 sm:p-6"
    >
      <div className="mb-5">
        <div className="text-xs font-bold uppercase tracking-widest text-[#E50914]">
          Architecture Diagram
        </div>
        <h3 className="mt-1 text-lg font-extrabold text-white sm:text-xl">
          {diagram.title}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-zinc-400">{diagram.caption}</p>
      </div>

      <div className="space-y-5">
        {diagram.paths.map((path) => (
          <div key={path.label}>
            {diagram.paths.length > 1 && (
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-300">
                {path.label}
              </h4>
            )}
            <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
              {path.steps.map((step, index) => {
                const isActive =
                  activeStepIndex !== undefined &&
                  Math.min(activeStepIndex, path.steps.length - 1) === index;
                return (
                  <div
                    key={`${path.label}-${step.label}`}
                    className="contents"
                  >
                    <div
                      aria-current={isActive ? "step" : undefined}
                      className={`min-w-0 flex-1 rounded-xl border p-3 transition-colors sm:p-4 ${
                        isActive
                          ? "border-[#E50914]/70 bg-[#E50914]/10 shadow-[0_0_22px_rgba(229,9,20,0.12)]"
                          : "border-white/10 bg-[#191919]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                          Step {index + 1}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${KIND_STYLES[step.kind]}`}
                        >
                          {KIND_LABELS[step.kind]}
                        </span>
                      </div>
                      <div className="mt-2 text-sm font-bold text-white">{step.label}</div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                        {step.detail}
                      </p>
                    </div>
                    {index < path.steps.length - 1 && (
                      <>
                        <ArrowDown
                          aria-hidden="true"
                          className="mx-auto h-4 w-4 shrink-0 text-[#E50914] md:hidden"
                        />
                        <ArrowRight
                          aria-hidden="true"
                          className="my-auto hidden h-4 w-4 shrink-0 text-[#E50914] md:block"
                        />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
