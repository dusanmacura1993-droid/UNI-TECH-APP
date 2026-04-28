import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/dashboard-data";
import { requireSession } from "@/lib/auth";

export async function GET() {
  try {
    await requireSession();
    const data = await getDashboardData();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

