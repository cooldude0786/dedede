"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { DiagramDefinition } from "@/data/workshopContent";

const ArchitectureThreeCanvas = dynamic(
  () => import("./three/ArchitectureThreeCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[360px] w-full items-center justify-center rounded-xl border border-white/10 bg-[#121212] text-sm text-zinc-400 sm:h-[420px]">
        Loading interactive 3D architecture...
      </div>
    ),
  },
);

interface DiagramStageProps {
  diagrams: DiagramDefinition[];
}

export default function DiagramStage({ diagrams }: DiagramStageProps) {
  const [selectedDiagramIdx, setSelectedDiagramIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string>("all");
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);

  const diagram = diagrams[selectedDiagramIdx] ?? diagrams[0];

  // Reset variant & step when switching diagram tabs
  useEffect(() => {
    const defaultVariant = diagram?.toggleModes?.[0]?.activeVariant ?? "all";
    setSelectedVariant(defaultVariant);
    setStepIdx(0);
    setAutoPlay(false);
  }, [diagram]);

  const visibleSteps = useMemo(() => {
    if (!diagram) return [];
    return diagram.steps.filter(
      (s) => !s.variant || s.variant === "all" || s.variant === selectedVariant,
    );
  }, [diagram, selectedVariant]);

  const safeStepIdx = Math.min(stepIdx, Math.max(visibleSteps.length - 1, 0));
  const activeStep = visibleSteps[safeStepIdx] ?? null;

  useEffect(() => {
    if (!autoPlay || visibleSteps.length <= 1) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % visibleSteps.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [autoPlay, visibleSteps.length]);

  if (!diagram) return null;

  return (
    <div className="rounded-2xl border border-white/15 bg-[#161616] p-4 sm:p-6">
      {/* Diagram Tabs */}
      {diagrams.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {diagrams.map((d, idx) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDiagramIdx(idx)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                idx === selectedDiagramIdx
                  ? "bg-[#E50914] text-white shadow-[0_0_20px_rgba(229,9,20,0.35)]"
                  : "border border-white/10 bg-[#1f1f1f] text-zinc-300 hover:border-white/25 hover:text-white"
              }`}
            >
              {d.title}
            </button>
          ))}
        </div>
      )}

      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h4 className="text-lg font-bold text-white">{diagram.title}</h4>
          <p className="text-xs text-zinc-400 sm:text-sm">{diagram.subtitle}</p>
        </div>

        {/* Interactive Scenario Toggle (Cache Hit/Miss or Sync/Queue) */}
        {diagram.toggleModes && diagram.toggleModes.length > 0 && (
          <div className="inline-flex rounded-lg border border-white/15 bg-[#111111] p-1">
            {diagram.toggleModes.map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setSelectedVariant(mode.activeVariant);
                  setStepIdx(0);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                  selectedVariant === mode.activeVariant
                    ? "bg-[#E50914] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {diagram.toggleModes && (
        <div className="mb-3 rounded-lg border border-white/10 bg-[#1c1c1c] px-3.5 py-2 text-xs text-zinc-300">
          {
            diagram.toggleModes.find((m) => m.activeVariant === selectedVariant)
              ?.description
          }
        </div>
      )}

      {/* Three.js 3D Stage */}
      <ArchitectureThreeCanvas
        diagram={diagram}
        activeStepId={activeStep?.id ?? null}
        visibleSteps={visibleSteps}
      />

      {/* Step-by-Step Controls & Active Narration */}
      {activeStep && (
        <div className="mt-4 rounded-xl border border-white/10 bg-[#1d1d1d] p-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#E50914]">
                Step {safeStepIdx + 1} of {visibleSteps.length}
              </div>
              <div className="mt-0.5 text-base font-bold text-white">
                {activeStep.label}
              </div>
              <p className="mt-1 text-sm text-zinc-300">{activeStep.detail}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx((prev) =>
                    prev <= 0 ? visibleSteps.length - 1 : prev - 1,
                  );
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#141414] px-3 py-2 text-xs font-semibold text-white transition hover:border-white/35"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>

              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#141414] px-3 py-2 text-xs font-semibold text-white transition hover:border-white/35"
              >
                {autoPlay ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#E50914]" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#46D369]" />
                    Auto
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx((prev) => (prev + 1) % visibleSteps.length);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#E50914] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#f6121d]"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Step pills */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleSteps.map((step, idx) => (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx(idx);
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                  idx === safeStepIdx
                    ? "bg-[#E50914] text-white"
                    : "bg-[#141414] text-zinc-400 hover:text-white"
                }`}
              >
                {step.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
