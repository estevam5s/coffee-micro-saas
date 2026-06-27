import { requireCompany } from "@/lib/data/context";
import { MenuManager } from "@/components/app/menu-manager";

export const metadata = { title: "Cardápio" };

export default async function MenuPage() {
  const { company, supabase } = await requireCompany();
  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("menu_categories").select("*").eq("company_id", company.id).order("position"),
    supabase.from("products").select("id,name,description,price,cost,available,category_id").eq("company_id", company.id).order("name"),
  ]);
  return <MenuManager categories={categories ?? []} products={products ?? []} />;
}
