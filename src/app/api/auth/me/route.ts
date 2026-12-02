import { NextResponse } from "next/server";
import { isDbConfigured } from "@/db";
import { getSessionFromCookies, SESSION_COOKIE_NAME } from "@/lib/auth";
import {
  getGlobalWorkshopState,
  getOrCreateUserProgress,
  getUserIfExists,
} from "@/lib/workshopRepo";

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

    const dbUser = await getUserIfExists(session.userId);
    if (!dbUser) {
      const response = NextResponse.json({
        user: null,
        workshop,
        progress: null,
        dbConfigured: true,
      });
      response.cookies.set(SESSION_COOKIE_NAME, "", { path: "/", maxAge: 0 });
      return response;
    }

    const progress = await getOrCreateUserProgress(dbUser.id);
    return NextResponse.json({
      user: {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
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
