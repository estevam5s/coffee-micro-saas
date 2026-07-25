"use server";

import { requireCompany } from "@/lib/data/context";
import { revalidatePath } from "next/cache";

export async function openCash(openingAmount: number) {
  const { unit, user, supabase } = await requireCompany();
  if (!unit) throw new Error("Selecione uma unidade");
  const { data: existing } = await supabase.from("cash_sessions").select("id").eq("unit_id", unit.id).eq("status", "aberto").maybeSingle();
  if (existing) throw new Error("Já existe um caixa aberto");
  await supabase.from("cash_sessions").insert({ unit_id: unit.id, opened_by: user.id, opening_amount: openingAmount, status: "aberto" });
  revalidatePath("/app/cash");
}

export async function cashMovement(sessionId: string, kind: string, amount: number, description: string) {
  const { user, supabase } = await requireCompany();
  await supabase.from("cash_movements").insert({ session_id: sessionId, kind, amount, description, created_by: user.id });
  revalidatePath("/app/cash");
}

export async function closeCash(sessionId: string, countedAmount: number) {
  const { user, supabase } = await requireCompany();
  const { data: movements } = await supabase.from("cash_movements").select("kind,amount").eq("session_id", sessionId);
  const { data: session } = await supabase.from("cash_sessions").select("opening_amount").eq("id", sessionId).single();
  const sup = (movements ?? []).filter((m: any) => m.kind === "suprimento").reduce((s: number, m: any) => s + Number(m.amount), 0);
  const sang = (movements ?? []).filter((m: any) => m.kind === "sangria").reduce((s: number, m: any) => s + Number(m.amount), 0);
  const vendas = (movements ?? []).filter((m: any) => m.kind === "venda").reduce((s: number, m: any) => s + Number(m.amount), 0);
  const expected = Number(session?.opening_amount ?? 0) + sup + vendas - sang;
  await supabase.from("cash_sessions").update({
    status: "fechado", closed_by: user.id, closed_at: new Date().toISOString(),
    closing_amount: countedAmount, expected_amount: expected, difference: countedAmount - expected,
  }).eq("id", sessionId);
  revalidatePath("/app/cash");
}
