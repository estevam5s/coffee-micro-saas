import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";

export default async function AdminSubscriptions() {
  const supabase = createAdminClient();
  const { data: subs } = await supabase.from("subscriptions").select("id,plan_slug,status,interval,current_period_end,cancel_at_period_end,companies(name)").order("created_at", { ascending: false }).limit(100);
  const v = (s: string) => s === "active" ? "success" : s === "trialing" ? "warning" : s === "canceled" ? "destructive" : "secondary";
  return (
    <div>
      <AdminHeader title="Assinaturas" subtitle={`${subs?.length ?? 0} assinaturas`} />
      <div className="p-8">
        <Table head={["Empresa", "Plano", "Status", "Ciclo", "Renova"]}>
          {(subs ?? []).map((s: any) => (
            <tr key={s.id}>
              <td className="px-4 py-3 font-medium">{s.companies?.name || "—"}</td>
              <td className="px-4 py-3 capitalize">{s.plan_slug}</td>
              <td className="px-4 py-3"><Badge variant={v(s.status) as any}>{s.status}</Badge>{s.cancel_at_period_end && <Badge variant="destructive" className="ml-1">cancela</Badge>}</td>
              <td className="px-4 py-3 text-ink-2">{s.interval === "year" ? "Anual" : "Mensal"}</td>
              <td className="px-4 py-3 text-xs text-ink-3">{s.current_period_end ? new Date(s.current_period_end).toLocaleDateString("pt-BR") : "—"}</td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}
