import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, StatCard, Table } from "@/components/admin/ui";
import { Sparkles, Cpu, Building2 } from "lucide-react";
export default async function AdminAI() {
  const supabase = createAdminClient();
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const { data: usage, count } = await supabase.from("ai_usage").select("feature,model,created_at,companies(name)", { count: "exact" }).gte("created_at", since).order("created_at", { ascending: false }).limit(50);
  const counts: Record<string, number> = {};
  (usage ?? []).forEach((u: any) => { counts[u.feature] = (counts[u.feature] || 0) + 1; });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return (
    <div><AdminHeader title="Inteligência Artificial" subtitle="Uso da IA nos últimos 30 dias" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Chamadas de IA (30d)" value={count ?? 0} icon={Sparkles} />
          <StatCard label="Funcionalidades" value={top.length} icon={Cpu} />
          <StatCard label="Empresas usando" value={new Set((usage ?? []).map((u: any) => u.companies?.name)).size} icon={Building2} />
        </div>
        <Table head={["Empresa", "Funcionalidade", "Modelo", "Data"]}>
          {(usage ?? []).slice(0, 20).map((u: any, i) => <tr key={i}><td className="px-4 py-2.5 text-xs text-ink-3">{u.companies?.name || "—"}</td><td className="px-4 py-2.5 capitalize">{u.feature}</td><td className="px-4 py-2.5 text-xs text-ink-3">{u.model || "auto"}</td><td className="px-4 py-2.5 text-xs text-ink-3">{new Date(u.created_at).toLocaleDateString("pt-BR")}</td></tr>)}
        </Table>
      </div>
    </div>
  );
}
