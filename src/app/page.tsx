import { redirect } from "next/navigation";
import { getDashboardData } from "@/lib/dashboard-data";
import { getSession } from "@/lib/auth";
import { DashboardApp } from "@/components/dashboard-app";

export default async function HomePage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const data = await getDashboardData();

  return <DashboardApp initialData={data} currentUser={session} />;
}

