import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  ALL_EPISODE_IDS,
  EpisodeId,
  VERSION_EPISODES,
} from "@/data/workshopContent";
import { ensureSchema, getDb, isDbConfigured } from "@/db";
import { userProgress } from "@/db/schema";
import { getSessionFromCookies } from "@/lib/auth";
import { getOrCreateUserProgress } from "@/lib/workshopRepo";

export async function POST(request: Request) {
  try {
    if (!isDbConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 },
      );
    }

    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      toggleTopicId?: string;
      completeEpisode?: string;
      lastEpisode?: string;
      episodeSummary?: {
        episodeId?: string;
        text?: string;
      };
    };

    if (body.episodeSummary !== undefined) {
      const summary = body.episodeSummary;
      if (!summary || typeof summary !== "object") {
        return NextResponse.json(
          { error: "Provide a valid episode summary." },
          { status: 400 },
        );
      }
      const { episodeId, text } = summary;
      if (
        typeof episodeId !== "string" ||
        !VERSION_EPISODES.some((episode) => episode.id === episodeId) ||
        typeof text !== "string" ||
        text.length > 2000
      ) {
        return NextResponse.json(
          { error: "Provide a valid episode summary of at most 2,000 characters." },
          { status: 400 },
        );
      }
    }

    await ensureSchema();
    const db = getDb();
    const current = await getOrCreateUserProgress(session.userId);

    const readTopics = new Set(current.readTopics);
    if (body.toggleTopicId) {
      if (readTopics.has(body.toggleTopicId)) {
        readTopics.delete(body.toggleTopicId);
      } else {
        readTopics.add(body.toggleTopicId);
      }
    }

    const completedEpisodes = new Set(current.completedEpisodes);
    if (
      body.completeEpisode &&
      ALL_EPISODE_IDS.includes(body.completeEpisode as EpisodeId)
    ) {
      completedEpisodes.add(body.completeEpisode);
    }

    const lastEpisode =
      body.lastEpisode && ALL_EPISODE_IDS.includes(body.lastEpisode as EpisodeId)
        ? body.lastEpisode
        : current.lastEpisode;

    const episodeSummaries = { ...current.episodeSummaries };
    if (body.episodeSummary) {
      const { episodeId, text } = body.episodeSummary;
      if (episodeId && text !== undefined) {
        if (text.trim()) {
          episodeSummaries[episodeId] = text;
        } else {
          delete episodeSummaries[episodeId];
        }
      }
    }

    await db
      .update(userProgress)
      .set({
        readTopics: Array.from(readTopics),
        completedEpisodes: Array.from(completedEpisodes),
        episodeSummaries,
        lastEpisode,
        updatedAt: new Date(),
      })
      .where(eq(userProgress.userId, session.userId));

    const updated = await getOrCreateUserProgress(session.userId);
    return NextResponse.json({ progress: updated });
  } catch (error) {
    console.error("Progress update error:", error);
    return NextResponse.json(
      { error: "Unable to save progress." },
      { status: 500 },
    );
  }
}
