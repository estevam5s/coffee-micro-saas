import { requireCompany } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";

export const metadata = { title: "Clientes" };

export default async function CustomersPage() {
  const { company, supabase } = await requireCompany();
  const { data: customers } = await supabase.from("customers").select("id,name,phone,loyalty_points,cashback_balance,total_spent,orders_count").eq("company_id", company.id).order("total_spent", { ascending: false }).limit(100);
  const list = customers ?? [];
  return (
    <div>
      <PageHeader title="Clientes" subtitle={`${list.length} clientes · fidelidade e cashback`} />
      <div className="p-6">
        {list.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-ink-3">
            <Users className="mx-auto h-8 w-8 opacity-40" /><p className="mt-3">Nenhum cliente cadastrado ainda.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border bg-surface">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-3">
                <th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Pedidos</th><th className="px-4 py-3">Total gasto</th><th className="px-4 py-3">Pontos</th><th className="px-4 py-3">Cashback</th>
              </tr></thead>
              <tbody className="divide-y divide-border">
                {list.map((c: any) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3"><p className="font-medium">{c.name}</p><p className="text-xs text-ink-3">{c.phone}</p></td>
                    <td className="px-4 py-3">{c.orders_count}</td>
                    <td className="px-4 py-3 font-semibold">{brl(c.total_spent)}</td>
                    <td className="px-4 py-3"><Badge variant="gold">{c.loyalty_points} ★</Badge></td>
                    <td className="px-4 py-3">{brl(c.cashback_balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
