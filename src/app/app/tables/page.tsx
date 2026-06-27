import { requireCompany } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { TablesGrid } from "@/components/app/tables-grid";

export const metadata = { title: "Mesas" };

export default async function TablesPage() {
  const { unit, supabase } = await requireCompany();
  const { data: tables } = unit
    ? await supabase.from("tables").select("id,number,label,seats,status,occupied_at").eq("unit_id", unit.id).order("number")
    : { data: [] };

  return (
    <div>
      <PageHeader title="Mesas" subtitle={`${unit?.name ?? ""} · ${tables?.length ?? 0} mesas`} />
      <div className="p-6"><TablesGrid tables={tables ?? []} /></div>
    </div>
  );
}
