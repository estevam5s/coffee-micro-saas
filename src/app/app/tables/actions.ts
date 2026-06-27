"use server";

import { requireCompany } from "@/lib/data/context";
import { revalidatePath } from "next/cache";

export async function setTableStatus(id: string, status: string) {
  const { supabase } = await requireCompany();
  const patch: any = { status };
  if (status === "ocupada") patch.occupied_at = new Date().toISOString();
  if (status === "livre") patch.occupied_at = null;
  await supabase.from("tables").update(patch).eq("id", id);
  revalidatePath("/app/tables");
}

export async function addTable(number: number, seats: number) {
  const { unit, supabase } = await requireCompany();
  if (!unit) throw new Error("Selecione uma unidade");
  await supabase.from("tables").insert({ unit_id: unit.id, number, seats });
  revalidatePath("/app/tables");
}
