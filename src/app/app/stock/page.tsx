import { requireCompany } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Package } from "lucide-react";

export const metadata = { title: "Estoque" };

export default async function StockPage() {
  const { company, supabase } = await requireCompany();
  const { data: items } = await supabase.from("ingredients").select("id,name,unit_measure,quantity,min_quantity,cost").eq("company_id", company.id).order("name");
  const list = items ?? [];
  const low = list.filter((i: any) => Number(i.quantity) <= Number(i.min_quantity));
  return (
    <div>
      <PageHeader title="Estoque" subtitle={`${list.length} insumos · ${low.length} em nível mínimo`} />
      <div className="space-y-6 p-6">
        {low.length > 0 && (
          <div className="flex items-center gap-2 rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm text-gold-d">
            <AlertTriangle className="h-4 w-4" /> {low.length} {low.length === 1 ? "insumo precisa" : "insumos precisam"} de reposição.
          </div>
        )}
        {list.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-ink-3">
            <Package className="mx-auto h-8 w-8 opacity-40" /><p className="mt-3">Nenhum insumo cadastrado.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-3">
                <th className="px-4 py-3">Insumo</th><th className="px-4 py-3">Quantidade</th><th className="px-4 py-3">Mínimo</th><th className="px-4 py-3">Custo</th><th className="px-4 py-3">Status</th>
              </tr></thead>
              <tbody className="divide-y divide-border">
                {list.map((i: any) => {
                  const isLow = Number(i.quantity) <= Number(i.min_quantity);
                  return (
                    <tr key={i.id}>
                      <td className="px-4 py-3 font-medium">{i.name}</td>
                      <td className="px-4 py-3">{i.quantity} {i.unit_measure}</td>
                      <td className="px-4 py-3 text-ink-3">{i.min_quantity} {i.unit_measure}</td>
                      <td className="px-4 py-3">{brl(i.cost)}</td>
                      <td className="px-4 py-3">{isLow ? <Badge variant="warning">Repor</Badge> : <Badge variant="success">OK</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
