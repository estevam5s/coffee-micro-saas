import { requireCompany } from "@/lib/data/context";
import { POS } from "@/components/app/pos";

export const metadata = { title: "PDV / Pedidos" };

export default async function POSPage() {
  const { company, unit, supabase } = await requireCompany();
  const [{ data: categories }, { data: products }, { data: tables }, { data: activeOrders }] = await Promise.all([
    supabase.from("menu_categories").select("id,name,icon").eq("company_id", company.id).order("position"),
    supabase.from("products").select("id,name,price,category_id").eq("company_id", company.id).eq("available", true).order("name"),
    unit ? supabase.from("tables").select("id,number,status").eq("unit_id", unit.id).order("number") : Promise.resolve({ data: [] }),
    supabase.from("orders").select("id,number,channel,status,total,created_at,table_id").eq("company_id", company.id).in("status", ["novo", "preparo", "pronto"]).order("created_at", { ascending: false }).limit(40),
  ]);

  return (
    <POS
      categories={categories ?? []}
      products={products ?? []}
      tables={(tables as any) ?? []}
      activeOrders={activeOrders ?? []}
    />
  );
}
