import { desc, eq } from "drizzle-orm";
import { ensureSchema, getDb, isDbConfigured } from "@/db";
import { quizAttempts, userProgress, users, workshopState } from "@/db/schema";
import { hashPassword, normalizeEmail, verifyPassword } from "@/lib/auth";

export interface PublicWorkshopState {
  unlockedEpisodes: string[];
  unlockedDiagrams: string[];
  updatedAt: string;
}

export interface QuizSummary {
  episode: string;
  answers: Record<string, number>;
  score: number;
  total: number;
  submittedAt: string;
}

export interface UserProgressBundle {
  readTopics: string[];
  completedEpisodes: string[];
  episodeSummaries: Record<string, string>;
  lastEpisode: string;
  quizzes: Record<string, QuizSummary>;
}

export async function getGlobalWorkshopState(): Promise<PublicWorkshopState> {
  if (!isDbConfigured()) {
    return {
      unlockedEpisodes: ["intro", "v0"],
      unlockedDiagrams: [],
      updatedAt: new Date().toISOString(),
    };
  }
  await ensureSchema();
  const db = getDb();
  const rows = await db
    .select()
    .from(workshopState)
    .where(eq(workshopState.id, 1))
    .limit(1);

  if (rows.length === 0) {
    return {
      unlockedEpisodes: ["intro", "v0"],
      unlockedDiagrams: [],
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    unlockedEpisodes: rows[0].unlockedEpisodes,
    unlockedDiagrams: rows[0].unlockedDiagrams,
    updatedAt: rows[0].updatedAt.toISOString(),
  };
}

export async function getUserIfExists(userId: number) {
  await ensureSchema();
  const db = getDb();
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return rows[0] ?? null;
}

export async function getOrCreateUserProgress(
  userId: number,
): Promise<UserProgressBundle> {
  await ensureSchema();
  const db = getDb();

  let progressRows = await db
    .select()
    .from(userProgress)
    .where(eq(userProgress.userId, userId))
    .limit(1);

  if (progressRows.length === 0) {
    await db
      .insert(userProgress)
      .values({
        userId,
        readTopics: [],
        completedEpisodes: [],
        lastEpisode: "intro",
      })
      .onConflictDoNothing();

    progressRows = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId))
      .limit(1);
  }

  const attempts = await db
    .select()
    .from(quizAttempts)
    .where(eq(quizAttempts.userId, userId))
    .orderBy(desc(quizAttempts.submittedAt));

  const quizzes: Record<string, QuizSummary> = {};
  for (const attempt of attempts) {
    if (!quizzes[attempt.episode]) {
      quizzes[attempt.episode] = {
        episode: attempt.episode,
        answers: attempt.answers,
        score: attempt.score,
        total: attempt.total,
        submittedAt: attempt.submittedAt.toISOString(),
      };
    }
  }

  const row = progressRows[0];
  return {
    readTopics: row?.readTopics ?? [],
    completedEpisodes: row?.completedEpisodes ?? [],
    episodeSummaries: row?.episodeSummaries ?? {},
    lastEpisode: row?.lastEpisode ?? "intro",
    quizzes,
  };
}

export async function authenticatePresenterEnv(
  emailInput: string,
  passwordInput: string,
) {
  const presenterEmail = process.env.PRESENTER_EMAIL
    ? normalizeEmail(process.env.PRESENTER_EMAIL)
    : "";
  const presenterPassword = process.env.PRESENTER_PASSWORD || "";
  const presenterName = process.env.PRESENTER_NAME || "Workshop Speaker";

  if (!presenterEmail || !presenterPassword) return null;
  if (normalizeEmail(emailInput) !== presenterEmail) return null;
  if (passwordInput !== presenterPassword) return null;

  await ensureSchema();
  const db = getDb();

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, presenterEmail))
    .limit(1);

  if (existing.length > 0) {
    if (existing[0].role !== "presenter") {
      await db
        .update(users)
        .set({ role: "presenter" })
        .where(eq(users.id, existing[0].id));
    }
    return { ...existing[0], role: "presenter" as const };
  }

  const passwordHash = await hashPassword(presenterPassword);
  const recoveryPinHash = await hashPassword("presenter");
  const inserted = await db
    .insert(users)
    .values({
      name: presenterName,
      email: presenterEmail,
      passwordHash,
      recoveryPinHash,
      role: "presenter",
    })
    .returning();

  return inserted[0];
}

export async function verifyUserCredentials(emailInput: string, passwordInput: string) {
  const presenterEmail = process.env.PRESENTER_EMAIL
    ? normalizeEmail(process.env.PRESENTER_EMAIL)
    : "";
  if (presenterEmail && normalizeEmail(emailInput) === presenterEmail) {
    return authenticatePresenterEnv(emailInput, passwordInput);
  }

  await ensureSchema();
  const db = getDb();
  const email = normalizeEmail(emailInput);

  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (rows.length === 0) return null;

  const valid = await verifyPassword(passwordInput, rows[0].passwordHash);
  if (!valid) return null;

  return rows[0];
}
