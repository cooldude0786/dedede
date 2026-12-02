import WorkshopApp from "@/components/WorkshopApp";
import { isDbConfigured } from "@/db";
import { getSessionFromCookies } from "@/lib/auth";
import { getGlobalWorkshopState, getOrCreateUserProgress } from "@/lib/workshopRepo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dbConfigured = isDbConfigured();
  const [workshop, session] = await Promise.all([
    getGlobalWorkshopState(),
    getSessionFromCookies(),
  ]);

  const progress =
    session && dbConfigured
      ? await getOrCreateUserProgress(session.userId)
      : null;

  const initialUser = session
    ? {
        id: session.userId,
        name: session.name,
        email: session.email,
        role: session.role,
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
