import { requireCompany } from "@/lib/data/context";
import { Sidebar } from "@/components/app/sidebar";
import { TrialBanner } from "@/components/app/trial-banner";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireCompany();

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      <Sidebar
        profile={ctx.profile}
        company={ctx.company}
        companies={ctx.companies}
        unit={ctx.unit}
        units={ctx.units}
        role={ctx.role}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TrialBanner company={ctx.company} />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
