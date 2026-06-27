import { createAdminClient } from "@/lib/supabase/admin";
import { AdminHeader, Table } from "@/components/admin/ui";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

export default async function AdminUsers() {
  const supabase = createAdminClient();
  const { data: users } = await supabase.from("profiles").select("id,email,full_name,role,is_blocked,created_at").order("created_at", { ascending: false }).limit(100);
  return (
    <div>
      <AdminHeader title="Usuários" subtitle={`${users?.length ?? 0} usuários`} />
      <div className="p-8">
        <Table head={["Usuário", "Papel", "Status", "Cadastro"]}>
          {(users ?? []).map((u: any) => (
            <tr key={u.id}>
              <td className="px-4 py-3"><p className="font-medium">{u.full_name || "—"}</p><p className="text-xs text-ink-3">{u.email}</p></td>
              <td className="px-4 py-3"><Badge variant={u.role === "user" ? "secondary" : "default"}>{u.role}</Badge></td>
              <td className="px-4 py-3">{u.is_blocked ? <Badge variant="destructive">Bloqueado</Badge> : <Badge variant="success">Ativo</Badge>}</td>
              <td className="px-4 py-3 text-xs text-ink-3">{formatDistanceToNow(new Date(u.created_at), { addSuffix: true, locale: ptBR })}</td>
            </tr>
          ))}
        </Table>
      </div>
    </div>
  );
}
