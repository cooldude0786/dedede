import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureSchema, getDb, isDbConfigured } from "@/db";
import { quizAttempts, userProgress, users } from "@/db/schema";
import { getSessionFromCookies, hashPassword } from "@/lib/auth";

export async function GET() {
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

    await ensureSchema();
    const db = getDb();

    const studentUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.role, "student"))
      .orderBy(desc(users.createdAt));

    const allProgress = await db.select().from(userProgress);
    const allAttempts = await db
      .select()
      .from(quizAttempts)
      .orderBy(desc(quizAttempts.submittedAt));

    const progressMap = new Map(allProgress.map((p) => [p.userId, p]));
    const quizMap = new Map<
      number,
      Record<
        string,
        {
          score: number;
          total: number;
          answers: Record<string, number>;
          submittedAt: string;
        }
      >
    >();
    for (const attempt of allAttempts) {
      if (!quizMap.has(attempt.userId)) {
        quizMap.set(attempt.userId, {});
      }
      const bucket = quizMap.get(attempt.userId)!;
      if (!bucket[attempt.episode]) {
        bucket[attempt.episode] = {
          score: attempt.score,
          total: attempt.total,
          answers: attempt.answers,
          submittedAt: attempt.submittedAt.toISOString(),
        };
      }
    }

    const students = studentUsers.map((student) => {
      const prog = progressMap.get(student.id);
      return {
        id: student.id,
        name: student.name,
        email: student.email,
        createdAt: student.createdAt.toISOString(),
        lastEpisode: prog?.lastEpisode ?? "intro",
        completedEpisodes: prog?.completedEpisodes ?? [],
        readTopicsCount: prog?.readTopics.length ?? 0,
        quizzes: quizMap.get(student.id) ?? {},
      };
    });

    return NextResponse.json({ students });
  } catch (error) {
    console.error("Presenter students error:", error);
    return NextResponse.json(
      { error: "Unable to load students." },
      { status: 500 },
    );
  }
}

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
      studentId?: number;
      newPassword?: string;
    };

    if (!body.studentId || !body.newPassword || body.newPassword.length < 6) {
      return NextResponse.json(
        { error: "Provide a studentId and a new password (min 6 chars)." },
        { status: 400 },
      );
    }

    await ensureSchema();
    const db = getDb();
    const passwordHash = await hashPassword(body.newPassword);

    const updated = await db
      .update(users)
      .set({ passwordHash })
      .where(and(eq(users.id, body.studentId), eq(users.role, "student")))
      .returning({ id: users.id });

    if (updated.length === 0) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Presenter password reset error:", error);
    return NextResponse.json(
      { error: "Unable to reset student password." },
      { status: 500 },
    );
  }
}
