import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureSchema, getDb, isDbConfigured } from "@/db";
import { users } from "@/db/schema";
import {
  hashPassword,
  normalizeEmail,
  normalizeRecoveryPin,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  try {
    if (!isDbConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured yet. Add DATABASE_URL to .env.local." },
        { status: 503 },
      );
    }

    const body = (await request.json()) as {
      email?: string;
      recoveryPin?: string;
      newPassword?: string;
    };

    const email = normalizeEmail(body.email || "");
    const recoveryPin = normalizeRecoveryPin(body.recoveryPin || "");
    const newPassword = body.newPassword || "";

    if (!email || !recoveryPin || newPassword.length < 6) {
      return NextResponse.json(
        {
          error:
            "Enter your email, your Recovery PIN / secret word, and a new password (min 6 characters).",
        },
        { status: 400 },
      );
    }

    await ensureSchema();
    const db = getDb();

    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (rows.length === 0) {
      return NextResponse.json(
        { error: "No account found with that email address." },
        { status: 404 },
      );
    }

    if (rows[0].role === "presenter") {
      return NextResponse.json(
        { error: "Presenter password is managed via environment configuration." },
        { status: 403 },
      );
    }

    const pinValid = await verifyPassword(recoveryPin, rows[0].recoveryPinHash);
    if (!pinValid) {
      return NextResponse.json(
        {
          error:
            "Recovery PIN did not match. Ask the workshop speaker to reset your password if you forgot it.",
        },
        { status: 401 },
      );
    }

    const passwordHash = await hashPassword(newPassword);
    await db
      .update(users)
      .set({ passwordHash })
      .where(eq(users.id, rows[0].id));

    return NextResponse.json({
      message: "Password updated! You can log in with your new password now.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Unable to reset password right now." },
      { status: 500 },
    );
  }
}
