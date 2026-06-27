import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, StatCard, Panel } from "@/components/admin/ui";
import { Building2, ShoppingCart, Users, TrendingUp } from "lucide-react";

export default async function AdminAnalytics() {
  const supabase = createAdminClient();
  const since = new Date(Date.now() - 14 * 864e5);
  const [{ data: companies }, { data: orders }] = await Promise.all([
    supabase.from("companies").select("created_at").gte("created_at", since.toISOString()),
    supabase.from("orders").select("created_at").gte("created_at", since.toISOString()),
  ]);
  const days: { label: string; companies: number; orders: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5); const key = d.toISOString().slice(0, 10);
    days.push({ label: d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      companies: (companies ?? []).filter((c: any) => c.created_at.slice(0, 10) === key).length,
      orders: (orders ?? []).filter((o: any) => o.created_at.slice(0, 10) === key).length });
  }
  const maxC = Math.max(1, ...days.map((d) => d.companies));
  const maxO = Math.max(1, ...days.map((d) => d.orders));
  return (
    <div>
      <AdminHeader title="Analytics" subtitle="Crescimento e engajamento" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-4">
          <StatCard label="Novas empresas (14d)" value={companies?.length ?? 0} icon={Building2} />
          <StatCard label="Pedidos (14d)" value={orders?.length ?? 0} icon={ShoppingCart} />
          <StatCard label="Pedidos/empresa" value={companies?.length ? ((orders?.length ?? 0) / companies.length).toFixed(1) : "0"} icon={TrendingUp} />
          <StatCard label="Ativação" value="—" icon={Users} />
        </div>
        <Panel title="Novas empresas por dia">
          <div className="flex h-40 items-end gap-1.5">{days.map((d, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><div className="w-full rounded-t bg-caramel" style={{ height: `${(d.companies / maxC) * 100}%`, minHeight: d.companies ? 4 : 0 }} /><span className="text-[9px] text-ink-3">{d.label}</span></div>)}</div>
        </Panel>
        <Panel title="Pedidos por dia">
          <div className="flex h-40 items-end gap-1.5">{days.map((d, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><div className="w-full rounded-t bg-gold" style={{ height: `${(d.orders / maxO) * 100}%`, minHeight: d.orders ? 4 : 0 }} /><span className="text-[9px] text-ink-3">{d.label}</span></div>)}</div>
        </Panel>
      </div>
    </div>
  );
}
