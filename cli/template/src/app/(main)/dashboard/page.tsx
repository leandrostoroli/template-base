import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { DashboardCard } from "@/components/dash-card";
import { ChartBarInteractive } from "@/components/chart-bar";
import { ChartRadialText } from "@/components/chart-radial-text";

export default async function Page() {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <div>
      <div className="grid auto-rows-min gap-4 md:grid-cols-5">
        <DashboardCard />
        <DashboardCard />
        <DashboardCard />
        <DashboardCard />
        <DashboardCard />
      </div>
      <div className="min-h-[100vh] mt-4 flex-1 rounded-xl md:min-h-min">
        <ChartBarInteractive />
        <div className="mt-4 grid auto-rows-min gap-4 md:grid-cols-5">
          <ChartRadialText />
        </div>
      </div>
    </div>
  )
}
