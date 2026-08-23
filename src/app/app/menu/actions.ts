"use server";

import { requireCompany } from "@/lib/data/context";
import { revalidatePath } from "next/cache";

export async function createCategory(name: string, icon: string) {
  const { company, supabase } = await requireCompany();
  const { error } = await supabase.from("menu_categories").insert({ company_id: company.id, name: name || "Nova categoria", icon: icon || "☕" });
  if (error) throw new Error(error.message);
  revalidatePath("/app/menu");
}

export async function deleteCategory(id: string) {
  const { supabase } = await requireCompany();
  await supabase.from("menu_categories").delete().eq("id", id);
  revalidatePath("/app/menu");
}

export async function upsertProduct(input: {
  id?: string; category_id: string | null; name: string; description?: string;
  price: number; cost?: number; available?: boolean;
}) {
  const { company, supabase } = await requireCompany();
  const row = {
    company_id: company.id,
    category_id: input.category_id,
    name: input.name || "Sem nome",
    description: input.description ?? null,
    price: input.price ?? 0,
    cost: input.cost ?? 0,
    available: input.available ?? true,
  };
  if (input.id) {
    const { error } = await supabase.from("products").update(row).eq("id", input.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("products").insert(row);
    if (error) throw new Error(error.message);
  }
  revalidatePath("/app/menu");
}

export async function toggleProduct(id: string, available: boolean) {
  const { supabase } = await requireCompany();
  await supabase.from("products").update({ available }).eq("id", id);
  revalidatePath("/app/menu");
}

export async function deleteProduct(id: string) {
  const { supabase } = await requireCompany();
  await supabase.from("products").delete().eq("id", id);
  revalidatePath("/app/menu");
}
