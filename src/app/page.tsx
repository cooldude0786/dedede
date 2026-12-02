import WorkshopApp from "@/components/WorkshopApp";
import { isDbConfigured } from "@/db";
import { getSessionFromCookies } from "@/lib/auth";
import {
  getGlobalWorkshopState,
  getOrCreateUserProgress,
  getUserIfExists,
} from "@/lib/workshopRepo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dbConfigured = isDbConfigured();
  const [workshop, session] = await Promise.all([
    getGlobalWorkshopState(),
    getSessionFromCookies(),
  ]);

  const dbUser =
    session && dbConfigured ? await getUserIfExists(session.userId) : null;

  const progress =
    dbUser && dbConfigured ? await getOrCreateUserProgress(dbUser.id) : null;

  const initialUser = dbUser
    ? {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
      }
    : null;

  return (
    <WorkshopApp
      initialUser={initialUser}
      initialWorkshop={workshop}
      initialProgress={progress}
      dbConfigured={dbConfigured}
    />
  );
}
