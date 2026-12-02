import { NextResponse } from "next/server";
import { isDbConfigured } from "@/db";
import { getSessionFromCookies } from "@/lib/auth";
import { getGlobalWorkshopState, getOrCreateUserProgress } from "@/lib/workshopRepo";

export async function GET() {
  try {
    const workshop = await getGlobalWorkshopState();
    const session = await getSessionFromCookies();

    if (!session) {
      return NextResponse.json({
        user: null,
        workshop,
        progress: null,
        dbConfigured: isDbConfigured(),
      });
    }

    if (!isDbConfigured()) {
      return NextResponse.json({
        user: {
          id: session.userId,
          name: session.name,
          email: session.email,
          role: session.role,
        },
        workshop,
        progress: null,
        dbConfigured: false,
      });
    }

    const progress = await getOrCreateUserProgress(session.userId);
    return NextResponse.json({
      user: {
        id: session.userId,
        name: session.name,
        email: session.email,
        role: session.role,
      },
      workshop,
      progress,
      dbConfigured: true,
    });
  } catch (error) {
    console.error("Auth me error:", error);
    return NextResponse.json(
      { error: "Unable to load session." },
      { status: 500 },
    );
  }
}
