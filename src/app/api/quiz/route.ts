import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { VERSION_EPISODES } from "@/data/workshopContent";
import { ensureSchema, getDb, isDbConfigured } from "@/db";
import { quizAttempts, userProgress } from "@/db/schema";
import { getSessionFromCookies } from "@/lib/auth";
import { getGlobalWorkshopState, getOrCreateUserProgress } from "@/lib/workshopRepo";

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
      episode?: string;
      answers?: Record<string, number>;
    };

    const episodeMeta = VERSION_EPISODES.find((ep) => ep.id === body.episode);
    if (!episodeMeta) {
      return NextResponse.json({ error: "Invalid episode." }, { status: 400 });
    }

    const workshop = await getGlobalWorkshopState();
    if (
      session.role !== "presenter" &&
      !workshop.unlockedEpisodes.includes(episodeMeta.id)
    ) {
      return NextResponse.json(
        { error: "This episode has not been unlocked by the speaker yet." },
        { status: 403 },
      );
    }

    const answers = body.answers ?? {};
    let score = 0;
    for (const q of episodeMeta.quiz) {
      if (answers[q.id] === q.correctIndex) {
        score += 1;
      }
    }

    await ensureSchema();
    const db = getDb();

    await db.insert(quizAttempts).values({
      userId: session.userId,
      episode: episodeMeta.id,
      answers,
      score,
      total: episodeMeta.quiz.length,
    });

    const currentProgress = await getOrCreateUserProgress(session.userId);
    const completed = new Set(currentProgress.completedEpisodes);
    completed.add(episodeMeta.id);

    await db
      .update(userProgress)
      .set({
        completedEpisodes: Array.from(completed),
        updatedAt: new Date(),
      })
      .where(eq(userProgress.userId, session.userId));

    const updated = await getOrCreateUserProgress(session.userId);
    return NextResponse.json({
      score,
      total: episodeMeta.quiz.length,
      progress: updated,
    });
  } catch (error) {
    console.error("Quiz submission error:", error);
    return NextResponse.json(
      { error: "Unable to submit quiz." },
      { status: 500 },
    );
  }
}
