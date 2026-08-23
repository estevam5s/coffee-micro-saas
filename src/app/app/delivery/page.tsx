import { requireCompany } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { brl } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Bike } from "lucide-react";

export const metadata = { title: "Delivery" };

export default async function DeliveryPage() {
  const { company, unit, supabase } = await requireCompany();
  const [{ data: orders }, { data: zones }] = await Promise.all([
    supabase.from("orders").select("id,number,status,total,created_at").eq("company_id", company.id).eq("channel", "delivery").order("created_at", { ascending: false }).limit(40),
    unit ? supabase.from("delivery_zones").select("*").eq("unit_id", unit.id) : Promise.resolve({ data: [] }),
  ]);
  return (
    <div>
      <PageHeader title="Delivery" subtitle={`${orders?.length ?? 0} pedidos · ${zones?.length ?? 0} zonas`} />
      <div className="grid gap-6 p-6 lg:grid-cols-3">
        <div className="lg:col-span-2 overflow-hidden rounded-lg border border-border bg-surface">
          <div className="border-b border-border px-4 py-3 font-semibold">Pedidos de delivery</div>
          {(!orders || orders.length === 0) ? <p className="p-8 text-center text-sm text-ink-3"><Bike className="mx-auto h-8 w-8 opacity-40" /><span className="mt-2 block">Nenhum pedido de delivery.</span></p> : (
            <div className="divide-y divide-border">
              {orders.map((o: any) => (
                <div key={o.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className="font-semibold">#{o.number}</span><span className="flex-1 text-ink-3">{new Date(o.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>
                  <Badge variant="secondary">{o.status}</Badge><span className="font-semibold">{brl(o.total)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="mb-3 font-semibold">Zonas de entrega</p>
          {(!zones || zones.length === 0) ? <p className="text-sm text-ink-3">Configure zonas e taxas de entrega.</p> : zones.map((z: any) => (
            <div key={z.id} className="flex items-center justify-between border-b border-border py-2 text-sm last:border-0"><span>{z.name}</span><span className="font-semibold">{brl(z.fee)}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
