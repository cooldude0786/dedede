import { redirect } from "next/navigation";
import PresenterStudentDashboard from "@/components/PresenterStudentDashboard";
import { isDbConfigured } from "@/db";
import { getSessionFromCookies } from "@/lib/auth";
import { getUserIfExists } from "@/lib/workshopRepo";

export const dynamic = "force-dynamic";

export default async function PresenterStudentsPage() {
  if (!isDbConfigured()) {
    redirect("/");
  }

  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/");
  }

  const user = await getUserIfExists(session.userId);
  if (!user || user.role !== "presenter") {
    redirect("/");
  }

  return <PresenterStudentDashboard />;
}
