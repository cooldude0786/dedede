import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ALL_EPISODE_IDS, EpisodeId, VersionEpisodeId } from "@/data/workshopContent";
import { ensureSchema, getDb, isDbConfigured } from "@/db";
import { workshopState } from "@/db/schema";
import { getSessionFromCookies } from "@/lib/auth";
import { getGlobalWorkshopState } from "@/lib/workshopRepo";

const VERSION_IDS: VersionEpisodeId[] = ["v0", "v1", "v2", "v3"];

export async function POST(request: Request) {
  try {
    if (!isDbConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 },
      );
    }

    const session = await getSessionFromCookies();
    if (!session || session.role !== "presenter") {
      return NextResponse.json({ error: "Presenter access required." }, { status: 403 });
    }

    const body = (await request.json()) as {
      action:
        | "toggle_episode"
        | "toggle_diagram"
        | "unlock_all"
        | "reset_to_v0";
      episode?: string;
    };

    if (
      body.action !== "toggle_episode" &&
      body.action !== "toggle_diagram" &&
      body.action !== "unlock_all" &&
      body.action !== "reset_to_v0"
    ) {
      return NextResponse.json({ error: "Invalid presenter action." }, { status: 400 });
    }
    if (
      body.action === "toggle_episode" &&
      (!body.episode || !ALL_EPISODE_IDS.includes(body.episode as EpisodeId))
    ) {
      return NextResponse.json({ error: "Invalid episode to toggle." }, { status: 400 });
    }
    if (
      body.action === "toggle_diagram" &&
      (!body.episode || !VERSION_IDS.includes(body.episode as VersionEpisodeId))
    ) {
      return NextResponse.json({ error: "Invalid episode diagram to toggle." }, { status: 400 });
    }

    await ensureSchema();
    const db = getDb();
    const current = await getGlobalWorkshopState();

    let unlockedEpisodes = new Set<string>(current.unlockedEpisodes);
    let unlockedDiagrams = new Set<string>(current.unlockedDiagrams);

    if (body.action === "reset_to_v0") {
      unlockedEpisodes = new Set(["intro", "v0"]);
      unlockedDiagrams = new Set();
    } else if (body.action === "unlock_all") {
      unlockedEpisodes = new Set(ALL_EPISODE_IDS);
      unlockedDiagrams = new Set(VERSION_IDS);
    } else if (
      body.action === "toggle_episode" &&
      body.episode
    ) {
      if (body.episode === "intro" || body.episode === "v0") {
        unlockedEpisodes.add(body.episode);
      } else if (unlockedEpisodes.has(body.episode)) {
        unlockedEpisodes.delete(body.episode);
      } else {
        unlockedEpisodes.add(body.episode);
      }
    } else if (
      body.action === "toggle_diagram" &&
      body.episode
    ) {
      if (unlockedDiagrams.has(body.episode)) {
        unlockedDiagrams.delete(body.episode);
      } else {
        unlockedDiagrams.add(body.episode);
        unlockedEpisodes.add(body.episode);
      }
    }

    const updatedRows = await db
      .update(workshopState)
      .set({
        unlockedEpisodes: ALL_EPISODE_IDS.filter((id) => unlockedEpisodes.has(id)),
        unlockedDiagrams: VERSION_IDS.filter((id) => unlockedDiagrams.has(id)),
        updatedAt: new Date(),
      })
      .where(eq(workshopState.id, 1))
      .returning({ id: workshopState.id });
    if (updatedRows.length === 0) {
      throw new Error("Workshop state row is missing.");
    }

    const updated = await getGlobalWorkshopState();
    return NextResponse.json({ workshop: updated });
  } catch (error) {
    console.error("Presenter state update error:", error);
    return NextResponse.json(
      { error: "Unable to update workshop state." },
      { status: 500 },
    );
  }
}
