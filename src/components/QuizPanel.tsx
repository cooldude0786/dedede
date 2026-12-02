"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, HelpCircle, Loader2, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/data/workshopContent";
import type { QuizSummary } from "@/lib/workshopRepo";

interface QuizPanelProps {
  episodeId: string;
  questions: QuizQuestion[];
  savedAttempt?: QuizSummary;
  onSubmitQuiz: (
    episodeId: string,
    answers: Record<string, number>,
  ) => Promise<void>;
}

export default function QuizPanel({
  episodeId,
  questions,
  savedAttempt,
  onSubmitQuiz,
}: QuizPanelProps) {
  const hasCompatibleSavedAttempt = Boolean(
    savedAttempt &&
      questions.every((question) =>
        Object.prototype.hasOwnProperty.call(savedAttempt.answers, question.id),
      ),
  );
  const [selected, setSelected] = useState<Record<string, number>>(
    hasCompatibleSavedAttempt ? savedAttempt?.answers ?? {} : {},
  );
  const [retaking, setRetaking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setSelected(hasCompatibleSavedAttempt ? savedAttempt?.answers ?? {} : {});
    setRetaking(false);
    setSubmitError(null);
  }, [episodeId, savedAttempt, hasCompatibleSavedAttempt]);

  const answeredCount = questions.filter((q) => selected[q.id] !== undefined).length;
  const allAnswered = answeredCount === questions.length;
  const showResults = hasCompatibleSavedAttempt && !retaking;

  const handleSubmit = async () => {
    if (!allAnswered || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmitQuiz(episodeId, selected);
      setRetaking(false);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Unable to submit your answers.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/15 bg-[#181818] p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E50914]">
            <HelpCircle className="h-4 w-4" />
            Quick Knowledge Check
          </div>
          <h3 className="mt-1 text-xl font-extrabold text-white">
            Episode Quiz ({questions.length} Questions)
          </h3>
        </div>

        {hasCompatibleSavedAttempt && savedAttempt && (
          <div className="rounded-full border border-[#46D369]/40 bg-[#46D369]/15 px-3.5 py-1 text-xs font-bold text-[#46D369]">
            Saved Score: {savedAttempt.score} / {savedAttempt.total}
          </div>
        )}
      </div>

      <div className="mt-5 space-y-5">
        {questions.map((q, qIndex) => {
          const picked = selected[q.id];
          return (
            <div
              key={q.id}
              className="rounded-xl border border-white/10 bg-[#141414] p-4"
            >
              <div className="text-sm font-bold text-white sm:text-base">
                {qIndex + 1}. {q.question}
              </div>

              <div className="mt-3 space-y-2">
                {q.options.map((option, optIdx) => {
                  const isChosen = picked === optIdx;
                  const isCorrect = optIdx === q.correctIndex;

                  let styleClass =
                    "border-white/10 bg-[#1b1b1b] text-zinc-200 hover:border-white/30";
                  if (showResults) {
                    if (isCorrect) {
                      styleClass =
                        "border-[#46D369]/60 bg-[#46D369]/15 text-white";
                    } else if (isChosen && !isCorrect) {
                      styleClass =
                        "border-red-500/60 bg-red-500/15 text-red-200";
                    }
                  } else if (isChosen) {
                    styleClass =
                      "border-[#E50914] bg-[#E50914]/15 text-white";
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={showResults}
                      onClick={() =>
                        setSelected((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left text-xs transition sm:text-sm ${styleClass}`}
                    >
                      <span>{option}</span>
                      {showResults && isCorrect && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#46D369]">
                          <CheckCircle2 className="h-4 w-4" />
                          Correct answer
                        </span>
                      )}
                      {showResults && isChosen && !isCorrect && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-red-300">
                          <XCircle className="h-4 w-4" />
                          Your answer
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {showResults && (
                <p className="mt-3 rounded-lg border border-white/10 bg-[#1a1a1a] px-3 py-2 text-xs text-zinc-300">
                  <strong className="text-white">Why:</strong> {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-zinc-400">
          {answeredCount} of {questions.length} answered
          {!showResults &&
            (allAnswered ? " · Ready to submit" : " · Answer all questions to submit")}
        </span>

        {showResults ? (
          <button
            type="button"
            onClick={() => {
              setSelected({});
              setRetaking(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#222222] px-5 py-2.5 text-sm font-bold text-white transition hover:border-white/40"
          >
            Retake Quiz
          </button>
        ) : (
          <button
            type="button"
            disabled={!allAnswered || submitting}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#f6121d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Answers
          </button>
        )}
      </div>
      {submitError && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {submitError}
        </p>
      )}
    </div>
  );
}
