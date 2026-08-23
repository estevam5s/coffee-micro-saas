import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table, EmptyState } from "@/components/admin/ui";
export default async function AdminAudit() {
  const supabase = createAdminClient();
  const { data: logs } = await supabase.from("audit_log").select("*").order("created_at", { ascending: false }).limit(100);
  return (
    <div><AdminHeader title="Auditoria" subtitle="Eventos administrativos sensíveis" />
      <div className="p-8">{(!logs || logs.length === 0) ? <EmptyState>Nenhum evento de auditoria registrado.</EmptyState> : (
        <Table head={["Ator", "Ação", "Entidade", "Quando"]}>
          {logs.map((l: any) => <tr key={l.id}><td className="px-4 py-3 text-xs text-ink-3">{l.actor_email || "sistema"}</td><td className="px-4 py-3 font-medium">{l.action}</td><td className="px-4 py-3 text-ink-2">{l.entity} {l.entity_id}</td><td className="px-4 py-3 text-xs text-ink-3">{new Date(l.created_at).toLocaleString("pt-BR")}</td></tr>)}
        </Table>)}
      </div>
    </div>
  );
}
