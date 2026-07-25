import Link from "next/link";
import { requireCompany } from "@/lib/data/context";
import { brl } from "@/lib/utils";
import { ShoppingCart, DollarSign, Receipt, Users, UtensilsCrossed, Sparkles, ArrowRight, TrendingUp } from "lucide-react";

export const metadata = { title: "Visão geral" };

export default async function AppHome() {
  const { company, unit, profile, supabase } = await requireCompany();

  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const [{ data: todayOrders }, { count: productCount }, { count: customerCount }, { data: openCash }] = await Promise.all([
    supabase.from("orders").select("total,status").eq("company_id", company.id).gte("created_at", startOfDay.toISOString()),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("company_id", company.id),
    supabase.from("customers").select("*", { count: "exact", head: true }).eq("company_id", company.id),
    unit ? supabase.from("cash_sessions").select("id,opening_amount").eq("unit_id", unit.id).eq("status", "aberto").maybeSingle() : Promise.resolve({ data: null }),
  ]);

  const orders = todayOrders ?? [];
  const revenue = orders.filter((o: any) => o.status !== "cancelado").reduce((s: number, o: any) => s + Number(o.total), 0);
  const count = orders.filter((o: any) => o.status !== "cancelado").length;
  const ticket = count ? revenue / count : 0;
  const firstName = (profile?.full_name || "").split(" ")[0] || "por aqui";
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  const stats = [
    { label: "Faturamento (hoje)", value: brl(revenue), icon: DollarSign },
    { label: "Pedidos (hoje)", value: count, icon: ShoppingCart },
    { label: "Ticket médio", value: brl(ticket), icon: Receipt },
    { label: "Clientes", value: customerCount ?? 0, icon: Users },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink-3">{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })} · {unit?.name}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">{greet}, {firstName} ☕</h1>
        </div>
        <Link href="/app/pos" className="inline-flex h-11 items-center gap-2 rounded-pill bg-caramel px-6 text-sm font-semibold text-white transition hover:bg-caramel-d active:scale-[0.96]">
          <ShoppingCart className="h-4 w-4" /> Abrir PDV
        </Link>
      </div>

      {/* Cash state */}
      {unit && (
        <div className="mt-6 flex items-center gap-3 rounded-lg border border-border bg-surface p-4 text-sm">
          <span className={`h-2.5 w-2.5 rounded-full ${openCash ? "bg-success" : "bg-ink-3"}`} />
          {openCash ? <>Caixa <strong>aberto</strong> — fundo {brl((openCash as any).opening_amount)}. <Link href="/app/cash" className="ml-auto font-semibold text-caramel hover:underline">Gerenciar →</Link></>
                    : <>Caixa fechado. <Link href="/app/cash" className="ml-auto font-semibold text-caramel hover:underline">Abrir caixa →</Link></>}
        </div>
      )}

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-border bg-surface p-4">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-caramel/10 text-caramel"><s.icon className="h-4 w-4" /></span>
            <p className="mt-3 font-display text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-ink-3">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { href: "/app/menu", icon: UtensilsCrossed, t: "Montar cardápio", d: `${productCount ?? 0} produtos cadastrados` },
          { href: "/app/assistant", icon: Sparkles, t: "Assistente IA", d: "Previsões e insights do negócio" },
          { href: "/app/reports", icon: TrendingUp, t: "Relatórios & BI", d: "Vendas, CMV e lucratividade" },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="group flex items-center gap-4 rounded-lg border border-border bg-surface p-5 transition hover:border-caramel/40 hover:shadow-card">
            <span className="grid h-11 w-11 place-items-center rounded-md bg-surface-2 text-caramel group-hover:bg-caramel group-hover:text-white"><c.icon className="h-5 w-5" /></span>
            <div className="flex-1"><p className="font-semibold">{c.t}</p><p className="text-xs text-ink-2">{c.d}</p></div>
            <ArrowRight className="h-4 w-4 text-ink-3 transition group-hover:translate-x-1 group-hover:text-caramel" />
          </Link>
        ))}
      </div>
    </div>
  );
}
