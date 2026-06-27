import { requireCompany } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { CashPanel } from "@/components/app/cash-panel";

export const metadata = { title: "Caixa" };

export default async function CashPage() {
  const { unit, supabase } = await requireCompany();
  if (!unit) return <div className="p-8 text-ink-2">Selecione uma unidade.</div>;

  const { data: session } = await supabase.from("cash_sessions").select("*").eq("unit_id", unit.id).eq("status", "aberto").maybeSingle();
  let movements: any[] = [];
  if (session) {
    const { data } = await supabase.from("cash_movements").select("*").eq("session_id", session.id).order("created_at", { ascending: false });
    movements = data ?? [];
  }
  const { data: recent } = await supabase.from("cash_sessions").select("id,opened_at,closed_at,opening_amount,closing_amount,difference,status").eq("unit_id", unit.id).order("opened_at", { ascending: false }).limit(8);

  return (
    <div>
      <PageHeader title="Caixa" subtitle={unit.name} />
      <div className="p-6"><CashPanel session={session} movements={movements} recent={recent ?? []} /></div>
    </div>
  );
}
