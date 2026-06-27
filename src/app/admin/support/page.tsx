import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table, EmptyState, StatCard } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { LifeBuoy, MailOpen, CheckCircle2 } from "lucide-react";
export default async function AdminSupport() {
  const supabase = createAdminClient();
  const { data: tickets } = await supabase.from("support_tickets").select("*").order("created_at", { ascending: false }).limit(100);
  const open = (tickets ?? []).filter((t: any) => t.status === "open").length;
  return (
    <div><AdminHeader title="Suporte" subtitle="Tickets de clientes" />
      <div className="space-y-6 p-8">
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Abertos" value={open} icon={MailOpen} />
          <StatCard label="Total" value={tickets?.length ?? 0} icon={LifeBuoy} />
          <StatCard label="Resolvidos" value={(tickets ?? []).filter((t: any) => t.status === "resolved").length} icon={CheckCircle2} />
        </div>
        {(!tickets || tickets.length === 0) ? <EmptyState>Nenhum ticket de suporte ainda.</EmptyState> : (
          <Table head={["Assunto", "De", "Status", "Quando"]}>
            {tickets.map((t: any) => <tr key={t.id}><td className="px-4 py-3"><p className="font-medium">{t.subject}</p><p className="line-clamp-1 text-xs text-ink-3">{t.message}</p></td><td className="px-4 py-3 text-xs text-ink-3">{t.email}</td><td className="px-4 py-3"><Badge variant={t.status === "open" ? "warning" : "success"}>{t.status}</Badge></td><td className="px-4 py-3 text-xs text-ink-3">{new Date(t.created_at).toLocaleDateString("pt-BR")}</td></tr>)}
          </Table>)}
      </div>
    </div>
  );
}
