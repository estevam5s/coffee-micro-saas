"use server";
import { requireCompany } from "@/lib/data/context";
import { revalidatePath } from "next/cache";

export async function updateProfile(full_name: string, phone: string) {
  const { user, supabase } = await requireCompany();
  await supabase.from("profiles").update({ full_name, phone }).eq("id", user.id);
  revalidatePath("/app/settings");
}
export async function updateCompany(name: string, document: string) {
  const { company, supabase } = await requireCompany();
  await supabase.from("companies").update({ name, document }).eq("id", company.id);
  revalidatePath("/app/settings");
}
