import { NextResponse } from "next/server";
import { getGlobalWorkshopState } from "@/lib/workshopRepo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const workshop = await getGlobalWorkshopState();
    return NextResponse.json(workshop);
  } catch (error) {
    console.error("Workshop state error:", error);
    return NextResponse.json(
      { error: "Unable to fetch workshop state." },
      { status: 500 },
    );
  }
}
