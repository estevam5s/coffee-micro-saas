"use server";

import { requireCompany } from "@/lib/data/context";
import { revalidatePath } from "next/cache";
import type { OrderChannel, OrderStatus } from "@/lib/constants";

type CartItem = { product_id: string; name: string; quantity: number; unit_price: number };

export async function createOrder(input: {
  channel: OrderChannel; table_id?: string | null; customer_id?: string | null;
  items: CartItem[]; discount?: number; notes?: string;
}) {
  const { company, unit, supabase } = await requireCompany();
  if (!unit) throw new Error("Selecione uma unidade");
  if (!input.items.length) throw new Error("Adicione itens ao pedido");

  const subtotal = input.items.reduce((s, i) => s + i.unit_price * i.quantity, 0);
  const discount = input.discount ?? 0;
  const total = Math.max(0, subtotal - discount);

  // caixa aberto (opcional)
  const { data: cash } = await supabase.from("cash_sessions").select("id").eq("unit_id", unit.id).eq("status", "aberto").maybeSingle();

  const { data: order, error } = await supabase.from("orders").insert({
    company_id: company.id, unit_id: unit.id, channel: input.channel, status: "novo",
    table_id: input.table_id ?? null, customer_id: input.customer_id ?? null,
    cash_session_id: cash?.id ?? null, subtotal, discount, total, notes: input.notes ?? null,
  }).select("id,number").single();
  if (error) throw new Error(error.message);

  const items = input.items.map((i) => ({
    order_id: order.id, product_id: i.product_id, name: i.name,
    quantity: i.quantity, unit_price: i.unit_price, total: i.unit_price * i.quantity,
  }));
  await supabase.from("order_items").insert(items);

  // ocupa a mesa
  if (input.table_id) await supabase.from("tables").update({ status: "ocupada", occupied_at: new Date().toISOString() }).eq("id", input.table_id);

  revalidatePath("/app/pos");
  return { id: order.id, number: order.number };
}

export async function setOrderStatus(orderId: string, status: OrderStatus) {
  const { supabase } = await requireCompany();
  const patch: any = { status };
  if (status === "pronto") patch.prepared_at = new Date().toISOString();
  if (status === "entregue") patch.delivered_at = new Date().toISOString();
  await supabase.from("orders").update(patch).eq("id", orderId);

  // libera mesa ao entregar/cancelar
  if (status === "entregue" || status === "cancelado") {
    const { data: o } = await supabase.from("orders").select("table_id").eq("id", orderId).single();
    if (o?.table_id) await supabase.from("tables").update({ status: "livre", occupied_at: null }).eq("id", o.table_id);
  }
  revalidatePath("/app/pos");
}

export async function payOrder(orderId: string, method: string, amount: number) {
  const { supabase } = await requireCompany();
  await supabase.from("order_payments").insert({ order_id: orderId, method, amount });
  revalidatePath("/app/pos");
}
