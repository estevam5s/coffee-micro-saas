import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table, EmptyState } from "@/components/admin/ui";

export default async function AdminFranchises() {
  const supabase = createAdminClient();
  const { data: franchises } = await supabase.from("franchises").select("id,name,code,royalty_pct,created_at,companies(name)").order("created_at", { ascending: false });
  return (
    <div>
      <AdminHeader title="Franquias" subtitle={`${franchises?.length ?? 0} franquias`} />
      <div className="p-8">
        {(!franchises || franchises.length === 0) ? <EmptyState>Nenhuma franquia cadastrada. Disponível para empresas no plano Franquias.</EmptyState> : (
          <Table head={["Franquia", "Franqueadora", "Código", "Royalty"]}>
            {franchises.map((f: any) => (
              <tr key={f.id}><td className="px-4 py-3 font-medium">{f.name}</td><td className="px-4 py-3 text-ink-2">{f.companies?.name}</td><td className="px-4 py-3">{f.code || "—"}</td><td className="px-4 py-3">{f.royalty_pct}%</td></tr>
            ))}
          </Table>
        )}
      </div>
    </div>
  );
}
