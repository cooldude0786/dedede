"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Layers,
  Terminal,
  Vote,
  Link2,
} from "lucide-react";
import {
  LAB_GUIDES,
  type LabGuideId,
  type LabVersionId,
} from "@/data/labGuides";

interface LabGuideViewProps {
  guideId: LabGuideId;
  onSelectGuide: (id: LabGuideId) => void;
  onBackHome: () => void;
}

const VERSION_TABS: { id: "all" | LabVersionId; label: string }[] = [
  { id: "all", label: "All Versions (V0–V3)" },
  { id: "v0", label: "V0" },
  { id: "v1", label: "V1" },
  { id: "v2", label: "V2" },
  { id: "v3", label: "V3" },
];

function CopyableCommand({
  label,
  command,
  shell,
  note,
}: {
  label: string;
  command: string;
  shell?: string;
  note?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in restricted frames
    }
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#141414] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-white sm:text-sm">{label}</span>
          {shell && (
            <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              {shell}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:border-[#E50914] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#46D369]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copy
            </>
          )}
        </button>
      </div>

      <div className="mt-2.5 flex items-center gap-2 overflow-x-auto rounded-lg border border-white/10 bg-black/55 px-3 py-2.5">
        <Terminal className="h-4 w-4 shrink-0 text-[#E50914]" />
        <code className="whitespace-nowrap font-mono text-xs text-zinc-100 sm:text-sm">
          {command}
        </code>
      </div>

      {note && <p className="mt-2 text-xs text-zinc-400">{note}</p>}
    </div>
  );
}

export default function LabGuideView({
  guideId,
  onSelectGuide,
  onBackHome,
}: LabGuideViewProps) {
  const [selectedVersion, setSelectedVersion] = useState<"all" | LabVersionId>("all");
  const [copiedEnv, setCopiedEnv] = useState(false);

  const guide = LAB_GUIDES[guideId];
  const visibleVersions =
    selectedVersion === "all"
      ? guide.versions
      : guide.versions.filter((version) => version.id === selectedVersion);

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(guide.envTemplate);
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Switcher & Back Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#1b1b1b] px-3.5 py-2 text-xs font-bold text-zinc-200 transition hover:border-white/35 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Overview
        </button>

        <div className="inline-flex rounded-lg border border-white/15 bg-[#181818] p-1">
          <button
            type="button"
            onClick={() => {
              onSelectGuide("url");
              setSelectedVersion("all");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition ${
              guideId === "url"
                ? "bg-[#E50914] text-white"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <Link2 className="h-3.5 w-3.5" />
            URL Shortener Guide
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectGuide("voting");
              setSelectedVersion("all");
            }}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold transition ${
              guideId === "voting"
                ? "bg-[#E50914] text-white"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <Vote className="h-3.5 w-3.5" />
            Voting System Guide
          </button>
        </div>
      </div>

      {/* Header Card */}
      <section className="rounded-2xl border border-[#E50914]/35 bg-gradient-to-br from-[#231214] via-[#181818] to-[#141414] p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E50914]/40 bg-[#E50914]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#ff737b]">
          <Terminal className="h-3.5 w-3.5" />
          {guide.badge}
        </div>
        <h1 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
          {guide.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-300 sm:text-base">
          {guide.subtitle}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-black/35 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Local Project Folder
            </div>
            <code className="mt-1 block break-all font-mono text-xs text-[#46D369] sm:text-sm">
              {guide.repoFolder}
            </code>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/35 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Docker Compose Project Names
            </div>
            <code className="mt-1 block font-mono text-xs text-sky-300 sm:text-sm">
              {guide.composePrefix}
            </code>
          </div>
        </div>
      </section>

      {/* Prerequisites, Service Ports & .env */}
      <section className="grid gap-5 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#181818] p-5 lg:col-span-2">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
            Before You Start
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-zinc-300">
            {guide.prerequisites.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#46D369]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 border-t border-white/10 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Local URLs & Dashboards
            </h3>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {guide.serviceUrls.map((item) => (
                <a
                  key={item.label}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-xs transition hover:border-sky-400/40"
                >
                  <div>
                    <div className="font-bold text-white">{item.label}</div>
                    <div className="text-[11px] text-zinc-400">{item.note}</div>
                  </div>
                  <div className="flex items-center gap-1 font-mono text-sky-300">
                    <span>{item.url.replace(/^https?:\/\//, "")}</span>
                    <ExternalLink className="h-3 w-3" />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#181818] p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-white">
              Root .env File
            </h2>
            <button
              type="button"
              onClick={() => void handleCopyEnv()}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition hover:border-[#E50914] hover:text-white"
            >
              {copiedEnv ? (
                <>
                  <Check className="h-3 w-3 text-[#46D369]" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-zinc-400">
            Required by Docker Compose across V0–V3:
          </p>
          <pre className="mt-3 overflow-x-auto rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-xs leading-relaxed text-[#46D369]">
            {guide.envTemplate}
          </pre>
        </div>
      </section>

      {/* Version-to-Command Quick Comparison Matrix */}
      <section className="rounded-2xl border border-white/10 bg-[#181818] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
              <Layers className="h-4 w-4" />
              Quick Command Cheat Sheet
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-white">
              Which Command for Which Version (V0 – V3)
            </h2>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/15 text-[11px] uppercase tracking-wider text-zinc-400">
                <th className="py-2.5 pr-4 font-bold">Task</th>
                <th className="py-2.5 px-3 font-bold text-[#ff737b]">V0</th>
                <th className="py-2.5 px-3 font-bold text-[#ff737b]">V1</th>
                <th className="py-2.5 px-3 font-bold text-[#ff737b]">V2</th>
                <th className="py-2.5 pl-3 font-bold text-[#46D369]">V3</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {guide.versionMatrix.map((row) => (
                <tr key={row.action} className="align-top">
                  <td className="py-3 pr-4 font-semibold text-zinc-200">{row.action}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-zinc-300">{row.v0}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-zinc-300">{row.v1}</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-zinc-300">{row.v2}</td>
                  <td className="py-3 pl-3 font-mono text-[11px] text-zinc-200">{row.v3}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Version Filter + Step-by-Step Walkthrough */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-white sm:text-2xl">
            Step-by-Step Walkthrough by Version
          </h2>

          <div className="flex flex-wrap gap-1.5 rounded-lg border border-white/10 bg-[#181818] p-1">
            {VERSION_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedVersion(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                  selectedVersion === tab.id
                    ? "bg-[#E50914] text-white"
                    : "text-zinc-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          {visibleVersions.map((version) => (
            <div
              key={version.id}
              className="space-y-5 rounded-2xl border border-white/15 bg-[#181818] p-5 sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#E50914] px-2.5 py-0.5 text-xs font-black text-white">
                      {version.code}
                    </span>
                    <span className="rounded border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-sky-300">
                      project: {version.composeProject}
                    </span>
                    <span className="rounded border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-[#46D369]">
                      entry: {version.entryUrl}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-xl font-extrabold text-white">
                    {version.title}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                    <strong className="text-zinc-200">Topology:</strong>{" "}
                    {version.architecture}
                  </p>
                </div>

                <div className="max-w-sm rounded-lg border border-amber-400/25 bg-amber-400/10 px-3.5 py-2.5 text-xs text-amber-100">
                  <strong className="block text-[10px] uppercase tracking-wider text-amber-300">
                    What to Observe
                  </strong>
                  {version.bottleneckFocus}
                </div>
              </div>

              <div className="space-y-5">
                {version.steps.map((step) => (
                  <div
                    key={`${version.id}-${step.stepNumber}`}
                    className="rounded-xl border border-white/10 bg-black/25 p-4 sm:p-5"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 rounded-md bg-[#E50914]/20 px-2 py-0.5 font-mono text-xs font-bold text-[#ff737b]">
                        STEP {step.stepNumber}
                      </span>
                      <div>
                        <h4 className="text-base font-bold text-white">{step.title}</h4>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                          {step.purpose}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      {step.commands.map((cmd) => (
                        <CopyableCommand
                          key={`${version.id}-${step.stepNumber}-${cmd.label}`}
                          label={cmd.label}
                          command={cmd.command}
                          shell={cmd.shell}
                          note={cmd.note}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
