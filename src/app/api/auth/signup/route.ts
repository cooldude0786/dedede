import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureSchema, getDb, isDbConfigured } from "@/db";
import { userProgress, users } from "@/db/schema";
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
  normalizeEmail,
  normalizeRecoveryPin,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { getGlobalWorkshopState, getOrCreateUserProgress } from "@/lib/workshopRepo";

export async function POST(request: Request) {
  try {
    if (!isDbConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet. Add DATABASE_URL to .env.local." },
        { status: 503 },
      );
    }

    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      recoveryPin?: string;
    };

    const name = body.name?.trim() || "";
    const email = normalizeEmail(body.email || "");
    const password = body.password || "";
    const recoveryPin = normalizeRecoveryPin(body.recoveryPin || "");

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name (at least 2 characters)." },
        { status: 400 },
      );
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 },
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 },
      );
    }
    if (!recoveryPin || recoveryPin.length < 3) {
      return NextResponse.json(
        { error: "Please set a Recovery PIN or secret word (at least 3 characters)." },
        { status: 400 },
      );
    }

    const presenterEmail = process.env.PRESENTER_EMAIL
      ? normalizeEmail(process.env.PRESENTER_EMAIL)
      : "";
    if (presenterEmail && email === presenterEmail) {
      return NextResponse.json(
        { error: "This email is reserved for the workshop presenter. Please use Login." },
        { status: 403 },
      );
    }

    await ensureSchema();
    const db = getDb();

    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please switch to Login." },
        { status: 409 },
      );
    }

    const [passwordHash, recoveryPinHash] = await Promise.all([
      hashPassword(password),
      hashPassword(recoveryPin),
    ]);

    const inserted = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash,
        recoveryPinHash,
        role: "student",
      })
      .returning();

    const createdUser = inserted[0];

    await db.insert(userProgress).values({
      userId: createdUser.id,
      readTopics: [],
      completedEpisodes: [],
      lastEpisode: "intro",
    });

    const [workshop, progress] = await Promise.all([
      getGlobalWorkshopState(),
      getOrCreateUserProgress(createdUser.id),
    ]);

    const token = await createSessionToken({
      userId: createdUser.id,
      email: createdUser.email,
      name: createdUser.name,
      role: createdUser.role,
    });

    const response = NextResponse.json(
      {
        user: {
          id: createdUser.id,
          name: createdUser.name,
          email: createdUser.email,
          role: createdUser.role,
        },
        workshop,
        progress,
      },
      { status: 201 },
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 },
    );
  }
}
