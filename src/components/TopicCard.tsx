"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, ThumbsUp } from "lucide-react";
import type { TopicItem } from "@/data/workshopContent";

interface TopicCardProps {
  topic: TopicItem;
  isRead: boolean;
  onToggleRead: (topicId: string) => void;
}

export default function TopicCard({ topic, isRead, onToggleRead }: TopicCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-xl border transition ${
        expanded
          ? "border-[#E50914]/60 bg-[#1d1d1d]"
          : "border-white/10 bg-[#181818] hover:border-white/25"
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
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

        <ChevronDown
          className={`h-5 w-5 shrink-0 text-zinc-400 transition-transform ${
            expanded ? "rotate-180 text-[#E50914]" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="border-t border-white/10 px-4 pb-5 pt-4 sm:px-5">
          <p className="text-sm leading-relaxed text-zinc-200 sm:text-base">
            {topic.description}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <div className="rounded-lg border border-[#46D369]/25 bg-[#46D369]/5 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#46D369]">
                <ThumbsUp className="h-3.5 w-3.5" />
                Pros
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-200 sm:text-sm">
                {topic.pros.map((pro) => (
                  <li key={pro} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#46D369]" />
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                Cons & Trade-offs
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-200 sm:text-sm">
                {topic.cons.map((con) => (
                  <li key={con} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => onToggleRead(topic.id)}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                isRead
                  ? "border-[#46D369]/40 bg-[#46D369]/15 text-[#46D369] hover:bg-[#46D369]/25"
                  : "border-white/15 bg-white/5 text-zinc-200 hover:border-white/30 hover:bg-white/10"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isRead ? "Marked as Read" : "Mark Topic as Read"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
