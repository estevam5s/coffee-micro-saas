import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { brl } from "@/lib/utils";

export default async function AdminPlans() {
  const supabase = createAdminClient();
  const { data: plans } = await supabase.from("plans").select("*").order("sort_order");
  return (
    <div>
      <AdminHeader title="Planos" subtitle="Catálogo sincronizado com o Stripe" />
      <div className="p-8">
        <Table head={["Plano", "Mensal", "Anual", "Stripe", "Limites"]}>
          {(plans ?? []).map((p: any) => (
            <tr key={p.id}>
              <td className="px-4 py-3"><p className="font-medium">{p.name}</p><p className="text-xs text-ink-3">{p.description}</p></td>
              <td className="px-4 py-3">{brl(p.price_monthly)}</td>
              <td className="px-4 py-3">{brl(p.price_yearly)}</td>
              <td className="px-4 py-3">{p.stripe_price_id_monthly ? <Badge variant="success">conectado</Badge> : <Badge variant="secondary">—</Badge>}</td>
              <td className="px-4 py-3 text-xs text-ink-3">Unid: {p.limits?.units === -1 ? "∞" : p.limits?.units} · IA: {p.limits?.ai_actions === -1 ? "∞" : p.limits?.ai_actions}</td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}
