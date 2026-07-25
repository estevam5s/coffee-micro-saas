import { requireCompany } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { SalesChart } from "@/components/app/sales-chart";
import { DollarSign, ShoppingCart, Receipt, TrendingUp } from "lucide-react";

export const metadata = { title: "Relatórios & BI" };

export default async function ReportsPage() {
  const { company, supabase } = await requireCompany();
  const since = new Date(Date.now() - 14 * 864e5);
  const [{ data: orders }, { data: items }] = await Promise.all([
    supabase.from("orders").select("total,status,created_at").eq("company_id", company.id).neq("status", "cancelado").gte("created_at", since.toISOString()),
    supabase.from("order_items").select("name,quantity,total,order_id,orders!inner(company_id,created_at)").eq("orders.company_id", company.id).gte("orders.created_at", since.toISOString()).limit(2000),
  ]);

  const ordersList = orders ?? [];
  const revenue = ordersList.reduce((s: number, o: any) => s + Number(o.total), 0);
  const count = ordersList.length;
  const ticket = count ? revenue / count : 0;

  // série diária (14 dias)
  const days: { label: string; value: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5); const key = d.toISOString().slice(0, 10);
    days.push({ label: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }), value: ordersList.filter((o: any) => o.created_at.slice(0, 10) === key).reduce((s: number, o: any) => s + Number(o.total), 0) });
  }

  // top produtos
  const prodMap: Record<string, { qty: number; total: number }> = {};
  (items ?? []).forEach((it: any) => { prodMap[it.name] = prodMap[it.name] || { qty: 0, total: 0 }; prodMap[it.name].qty += it.quantity; prodMap[it.name].total += Number(it.total); });
  const topProducts = Object.entries(prodMap).sort((a, b) => b[1].total - a[1].total).slice(0, 8);
  const maxTop = topProducts[0]?.[1].total || 1;

  const stats = [
    { label: "Faturamento (14d)", value: brl(revenue), icon: DollarSign },
    { label: "Pedidos", value: count, icon: ShoppingCart },
    { label: "Ticket médio", value: brl(ticket), icon: Receipt },
    { label: "Média diária", value: brl(revenue / 14), icon: TrendingUp },
  ];

  return (
    <div>
      <PageHeader title="Relatórios & BI" subtitle="Desempenho dos últimos 14 dias" />
      <div className="space-y-6 p-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-surface p-4">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-caramel/10 text-caramel"><s.icon className="h-4 w-4" /></span>
              <p className="mt-3 font-display text-2xl font-bold">{s.value}</p><p className="text-xs text-ink-3">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="mb-4 font-semibold">Faturamento por dia</p>
          <SalesChart data={days} />
        </div>
        <div className="rounded-lg border border-border bg-surface p-5">
          <p className="mb-4 font-semibold">Produtos mais vendidos</p>
          {topProducts.length === 0 ? <p className="text-sm text-ink-3">Sem vendas no período.</p> : (
            <div className="space-y-2.5">
              {topProducts.map(([name, d]) => (
                <div key={name}>
                  <div className="flex justify-between text-sm"><span>{name}</span><span className="text-ink-2">{d.qty}un · {brl(d.total)}</span></div>
                  <div className="mt-1 h-2 rounded-pill bg-surface-2"><div className="h-full rounded-pill bg-caramel" style={{ width: `${(d.total / maxTop) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
