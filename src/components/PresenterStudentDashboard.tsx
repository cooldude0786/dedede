"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Clock3,
  KeyRound,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { VERSION_EPISODES } from "@/data/workshopContent";

interface StudentQuizAttempt {
  score: number;
  total: number;
  answers: Record<string, number>;
  submittedAt: string;
}

interface StudentRow {
  id: number;
  name: string;
  email: string;
  lastEpisode: string;
  completedEpisodes: string[];
  readTopicsCount: number;
  quizzes: Record<string, StudentQuizAttempt>;
}

export default function PresenterStudentDashboard() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [resetStudentId, setResetStudentId] = useState<number | null>(null);
  const [tempPassword, setTempPassword] = useState("");
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const loadStudents = async () => {
    setLoadingStudents(true);
    setStudentsError(null);
    try {
      const res = await fetch("/api/presenter/students", { cache: "no-store" });
      const data = (await res.json()) as {
        students?: StudentRow[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Unable to load student results.");
      }
      setStudents(data.students ?? []);
    } catch (error) {
      setStudentsError(
        error instanceof Error ? error.message : "Unable to load student results.",
      );
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    void loadStudents();
  }, []);

  const handlePasswordReset = async (studentId: number) => {
    if (tempPassword.length < 6) return;
    const res = await fetch("/api/presenter/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId, newPassword: tempPassword }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStudentsError(data.error || "Unable to reset the student password.");
      return;
    }
    setResetNotice("Password updated.");
    setResetStudentId(null);
    setTempPassword("");
    setTimeout(() => setResetNotice(null), 3000);
  };

  const quizResults = students.flatMap((student) => Object.values(student.quizzes));
  const totalCorrectAnswers = quizResults.reduce(
    (sum, quiz) => sum + quiz.score,
    0,
  );
  const totalQuizPoints = quizResults.reduce((sum, quiz) => sum + quiz.total, 0);
  const totalEarnedPoints = quizResults.reduce((sum, quiz) => sum + quiz.score, 0);
  const averageQuizScore =
    totalQuizPoints > 0
      ? Math.round((totalEarnedPoints / totalQuizPoints) * 100)
      : null;
  const rankedStudents = [...students].sort((left, right) => {
    const correctDifference =
      getCorrectAnswerCount(right) - getCorrectAnswerCount(left);
    if (correctDifference !== 0) return correctDifference;
    return left.name.localeCompare(right.name);
  });
  const query = studentSearch.trim().toLowerCase();
  const filteredStudents = rankedStudents.filter(
    (student) =>
      !query ||
      student.name.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query),
  );
  const selectedStudent = students.find(
    (student) => student.id === selectedStudentId,
  );

  return (
    <main className="min-h-screen bg-[#141414] px-4 py-6 text-white sm:px-8 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to workshop
            </Link>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#E50914]/15 p-3 text-[#ff737b]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff737b]">
                  Presenter workspace
                </p>
                <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                  Student Quiz Dashboard
                </h1>
              </div>
            </div>
            <p className="mt-3 max-w-2xl text-sm text-zinc-400">
              Review student progress and inspect the latest submitted answers
              for each episode quiz.
            </p>
          </div>

          <button
            type="button"
            disabled={loadingStudents}
            onClick={() => void loadStudents()}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#1c1c1c] px-4 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loadingStudents ? "animate-spin" : ""}`}
            />
            {loadingStudents ? "Loading" : "Refresh"}
          </button>
        </header>

        {studentsError && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {studentsError}
          </p>
        )}
        {resetNotice && (
          <p className="mb-5 rounded-lg border border-[#46D369]/40 bg-[#46D369]/10 px-4 py-3 text-sm font-semibold text-[#70e18a]">
            {resetNotice}
          </p>
        )}

        <section
          aria-label="Workshop quiz statistics"
          className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard label="Students" value={students.length} icon={<Users />} />
          <StatCard
            label="Latest quiz results"
            value={quizResults.length}
            icon={<BarChart3 />}
          />
          <StatCard
            label="Correct answers"
            value={totalCorrectAnswers}
            icon={<CheckCircle2 />}
          />
          <StatCard
            label="Average score"
            value={averageQuizScore === null ? "—" : `${averageQuizScore}%`}
          />
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.5fr)]">
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold">Leaderboard</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Ranked by correct answers across the latest attempt for each
                quiz. Ties share a rank.
              </p>
            </div>

            <label className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#1c1c1c] px-3 py-2.5 focus-within:border-white/35">
              <Search className="h-4 w-4 shrink-0 text-zinc-500" />
              <input
                type="search"
                value={studentSearch}
                onChange={(event) => setStudentSearch(event.target.value)}
                placeholder="Search name or email"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
              />
            </label>

            {students.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#1c1c1c] p-6 text-center text-sm text-zinc-400">
                {loadingStudents
                  ? "Loading student accounts…"
                  : "No student accounts found."}
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#1c1c1c] p-6 text-center text-sm text-zinc-400">
                No students match that search.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredStudents.map((student) => {
                  const quizCount = Object.keys(student.quizzes).length;
                  const isSelected = selectedStudentId === student.id;
                  const rank =
                    quizCount === 0
                      ? null
                      : 1 +
                        rankedStudents.filter(
                          (candidate) =>
                            Object.keys(candidate.quizzes).length > 0 &&
                            getCorrectAnswerCount(candidate) >
                              getCorrectAnswerCount(student),
                        ).length;
                  return (
                    <article
                      key={student.id}
                      className={`rounded-xl border bg-[#1c1c1c] p-4 transition ${
                        isSelected
                          ? "border-[#E50914]/70 ring-1 ring-[#E50914]/30"
                          : "border-white/10 hover:border-white/25"
                      }`}
                    >
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setSelectedStudentId(isSelected ? null : student.id)
                        }
                        className="w-full text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="truncate font-bold text-white">
                                {student.name}
                              </h3>
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                  rank === 1
                                    ? "bg-amber-400/15 text-amber-300"
                                    : rank !== null
                                      ? "bg-white/10 text-zinc-300"
                                      : "bg-white/5 text-zinc-500"
                                }`}
                              >
                                {rank === null ? "Unranked" : `#${rank}`}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-zinc-400">
                              {student.email}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <span className="text-right text-xs font-bold text-[#70e18a]">
                              {getCorrectAnswerCount(student)} correct
                            </span>
                            <ChevronDown
                              className={`mt-1 h-4 w-4 text-zinc-400 transition-transform ${
                                isSelected ? "rotate-180" : ""
                              }`}
                            />
                          </div>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          <span className="rounded-md bg-white/10 px-2 py-1 text-zinc-300">
                            {student.completedEpisodes.length}/4 episodes
                          </span>
                          <span className="rounded-md bg-[#E50914]/15 px-2 py-1 text-[#ff9da2]">
                            {quizCount}/4 quizzes
                          </span>
                          <span className="rounded-md bg-white/10 px-2 py-1 text-zinc-300">
                            {student.readTopicsCount} topics read
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-zinc-500">
                          Last episode:{" "}
                          <span className="font-semibold uppercase text-zinc-300">
                            {student.lastEpisode}
                          </span>
                        </p>
                      </button>

                      <div className="mt-3 border-t border-white/10 pt-3">
                        {resetStudentId === student.id ? (
                          <div className="flex gap-2">
                            <input
                              type="password"
                              value={tempPassword}
                              onChange={(event) =>
                                setTempPassword(event.target.value)
                              }
                              placeholder="New password (min 6)"
                              className="min-w-0 flex-1 rounded-md border border-white/15 bg-[#121212] px-3 py-2 text-xs text-white outline-none focus:border-[#E50914]"
                            />
                            <button
                              type="button"
                              disabled={tempPassword.length < 6}
                              onClick={() =>
                                void handlePasswordReset(student.id)
                              }
                              className="rounded-md bg-[#E50914] px-3 py-2 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setResetStudentId(student.id);
                              setTempPassword("");
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition hover:text-white"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            Reset student password
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section aria-live="polite">
            {selectedStudent ? (
              <StudentQuizReport student={selectedStudent} />
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#1c1c1c] p-8 text-center">
                <Users className="h-8 w-8 text-zinc-600" />
                <h2 className="mt-3 font-bold text-white">
                  Choose a student
                </h2>
                <p className="mt-1 max-w-sm text-sm text-zinc-500">
                  Their latest quiz scores and answer-by-answer feedback will
                  appear here.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function getCorrectAnswerCount(student: StudentRow) {
  return Object.values(student.quizzes).reduce(
    (total, quiz) => total + quiz.score,
    0,
  );
}

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#1c1c1c] p-5">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-zinc-400">
        {icon && <span className="text-[#ff737b]">{icon}</span>}
        {label}
      </div>
      <div className="mt-2 text-3xl font-extrabold text-white">{value}</div>
    </div>
  );
}

function StudentQuizReport({ student }: { student: StudentRow }) {
  const submittedEpisodes = VERSION_EPISODES.filter(
    (episode) => student.quizzes[episode.id],
  );

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#ff737b]">
            Student quiz report
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-white">
            {student.name}
          </h2>
          <p className="mt-1 text-sm text-zinc-400">{student.email}</p>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-zinc-300">
          {submittedEpisodes.length} of 4 quizzes submitted
        </span>
      </header>

      {submittedEpisodes.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#1c1c1c] p-6 text-sm text-zinc-400">
          This student has not submitted a quiz yet.
        </div>
      ) : (
        submittedEpisodes.map((episode) => {
          const attempt = student.quizzes[episode.id];
          return (
            <section
              key={episode.id}
              className="overflow-hidden rounded-xl border border-white/10 bg-[#1c1c1c]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-4">
                <div>
                  <h3 className="font-bold text-white">
                    {episode.code} — {episode.title}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-zinc-500">
                    <Clock3 className="h-3.5 w-3.5" />
                    Submitted {new Date(attempt.submittedAt).toLocaleString()}
                  </p>
                </div>
                <span className="rounded-full border border-[#46D369]/30 bg-[#46D369]/10 px-3 py-1.5 text-sm font-extrabold text-[#70e18a]">
                  {attempt.score} / {attempt.total}
                </span>
              </div>

              <div className="space-y-3 p-3 sm:p-4">
                {episode.quiz.map((question, questionIndex) => {
                  const selectedAnswer = attempt.answers[question.id];
                  return (
                    <article
                      key={question.id}
                      className="rounded-lg border border-white/10 bg-[#141414] p-3 sm:p-4"
                    >
                      <h4 className="text-sm font-semibold text-white">
                        {questionIndex + 1}. {question.question}
                      </h4>
                      <div className="mt-3 space-y-2">
                        {question.options.map((option, optionIndex) => {
                          const isCorrect = optionIndex === question.correctIndex;
                          const isSelected = optionIndex === selectedAnswer;
                          return (
                            <div
                              key={option}
                              className={`flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-xs ${
                                isCorrect
                                  ? "border-[#46D369]/40 bg-[#46D369]/10 text-white"
                                  : isSelected
                                    ? "border-red-500/40 bg-red-500/10 text-red-100"
                                    : "border-white/5 bg-[#1b1b1b] text-zinc-400"
                              }`}
                            >
                              <span>{option}</span>
                              <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
                                {isCorrect && (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5 text-[#70e18a]" />
                                    Correct answer
                                  </>
                                )}
                                {isSelected && !isCorrect && (
                                  <>
                                    <XCircle className="h-3.5 w-3.5 text-red-300" />
                                    Student answer
                                  </>
                                )}
                                {isSelected && isCorrect && (
                                  <span className="text-[#70e18a]">
                                    Student answer
                                  </span>
                                )}
                              </span>
                            </div>
                          );
                        })}
                        {selectedAnswer === undefined && (
                          <p className="text-xs text-amber-300">
                            No answer recorded for this question.
                          </p>
                        )}
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                        <span className="font-bold text-zinc-300">
                          Explanation:
                        </span>{" "}
                        {question.explanation}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
