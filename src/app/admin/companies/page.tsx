import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

export default async function AdminCompanies() {
  const supabase = createAdminClient();
  const { data: companies } = await supabase.from("companies").select("id,name,slug,plan,is_franchisor,created_at,units(count)").order("created_at", { ascending: false }).limit(100);
  return (
    <div>
      <AdminHeader title="Empresas" subtitle={`${companies?.length ?? 0} empresas (tenants)`} />
      <div className="p-8">
        <Table head={["Empresa", "Plano", "Unidades", "Tipo", "Criada"]}>
          {(companies ?? []).map((c: any) => (
            <tr key={c.id}>
              <td className="px-4 py-3"><p className="font-medium">{c.name}</p><p className="text-xs text-ink-3">{c.slug}</p></td>
              <td className="px-4 py-3 capitalize">{c.plan}</td>
              <td className="px-4 py-3">{c.units?.[0]?.count ?? 0}</td>
              <td className="px-4 py-3">{c.is_franchisor ? <Badge variant="gold">Franqueadora</Badge> : <Badge variant="secondary">Empresa</Badge>}</td>
              <td className="px-4 py-3 text-xs text-ink-3">{formatDistanceToNow(new Date(c.created_at), { addSuffix: true, locale: ptBR })}</td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}
