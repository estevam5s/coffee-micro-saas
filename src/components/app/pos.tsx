"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { brl } from "@/lib/utils";
import { createOrder, setOrderStatus } from "@/app/app/pos/actions";
import { ORDER_CHANNELS, ORDER_STATUS, type OrderChannel, type OrderStatus } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Minus, Trash2, Search, ShoppingCart, Loader2, Check, X } from "lucide-react";

type Cat = { id: string; name: string; icon: string };
type Prod = { id: string; name: string; price: number; category_id: string | null };
type Table = { id: string; number: number; status: string };
type Order = { id: string; number: number; channel: string; status: OrderStatus; total: number; created_at: string; table_id: string | null };
type Line = { product_id: string; name: string; unit_price: number; quantity: number };

export function POS({ categories, products, tables, activeOrders }: { categories: Cat[]; products: Prod[]; tables: Table[]; activeOrders: Order[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [cat, setCat] = useState<string>("all");
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<Line[]>([]);
  const [channel, setChannel] = useState<OrderChannel>("balcao");
  const [tableId, setTableId] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [placing, setPlacing] = useState(false);

  const filtered = useMemo(() => products.filter((p) =>
    (cat === "all" || p.category_id === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase()))
  ), [products, cat, q]);

  const subtotal = cart.reduce((s, l) => s + l.unit_price * l.quantity, 0);
  const total = Math.max(0, subtotal - discount);

  function add(p: Prod) {
    setCart((c) => {
      const i = c.findIndex((l) => l.product_id === p.id);
      if (i >= 0) { const n = [...c]; n[i] = { ...n[i], quantity: n[i].quantity + 1 }; return n; }
      return [...c, { product_id: p.id, name: p.name, unit_price: p.price, quantity: 1 }];
    });
  }
  function setQty(id: string, delta: number) {
    setCart((c) => c.map((l) => l.product_id === id ? { ...l, quantity: Math.max(0, l.quantity + delta) } : l).filter((l) => l.quantity > 0));
  }

  async function place() {
    if (!cart.length) return toast.error("Carrinho vazio");
    if (channel === "mesa" && !tableId) return toast.error("Selecione uma mesa");
    setPlacing(true);
    try {
      const res = await createOrder({ channel, table_id: channel === "mesa" ? tableId : null, items: cart, discount });
      toast.success(`Pedido #${res.number} criado!`);
      setCart([]); setDiscount(0); setTableId(null); router.refresh();
    } catch (e: any) { toast.error(e.message); } finally { setPlacing(false); }
  }

  function advance(o: Order) {
    const flow: OrderStatus[] = ["novo", "preparo", "pronto", "entregue"];
    const next = flow[Math.min(flow.indexOf(o.status) + 1, flow.length - 1)];
    start(async () => { await setOrderStatus(o.id, next); router.refresh(); });
  }

  return (
    <div className="flex h-full">
      {/* Produtos */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border p-4">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar produto..." className="pl-9" />
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto border-b border-border p-3">
          <button onClick={() => setCat("all")} className={`whitespace-nowrap rounded-pill px-3.5 py-1.5 text-sm font-semibold ${cat === "all" ? "bg-caramel text-white" : "bg-surface-2 text-ink-2"}`}>Tudo</button>
          {categories.map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className={`whitespace-nowrap rounded-pill px-3.5 py-1.5 text-sm font-semibold ${cat === c.id ? "bg-caramel text-white" : "bg-surface-2 text-ink-2"}`}>{c.icon} {c.name}</button>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-2 content-start gap-3 overflow-y-auto p-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p) => (
            <button key={p.id} onClick={() => add(p)} className="flex flex-col rounded-lg border border-border bg-surface p-3 text-left transition hover:border-caramel hover:shadow-card active:scale-[0.98]">
              <div className="mb-2 h-16 rounded ph-crema" />
              <p className="line-clamp-2 text-sm font-semibold">{p.name}</p>
              <p className="mt-auto font-display text-lg font-bold text-caramel">{brl(p.price)}</p>
            </button>
          ))}
          {filtered.length === 0 && <p className="col-span-full py-12 text-center text-sm text-ink-3">Nenhum produto. Cadastre no cardápio.</p>}
        </div>
      </div>

      {/* Carrinho */}
      <div className="flex w-80 flex-col border-l border-border bg-surface">
        <div className="border-b border-border p-3">
          <div className="grid grid-cols-4 gap-1">
            {ORDER_CHANNELS.slice(0, 4).map((c) => (
              <button key={c.id} onClick={() => setChannel(c.id)} className={`rounded-md py-1.5 text-[11px] font-semibold ${channel === c.id ? "bg-caramel text-white" : "bg-surface-2 text-ink-2"}`}>{c.label}</button>
            ))}
          </div>
          {channel === "mesa" && (
            <select value={tableId ?? ""} onChange={(e) => setTableId(e.target.value || null)} className="mt-2 h-9 w-full rounded-md border border-border bg-bg px-2 text-sm">
              <option value="">Selecione a mesa</option>
              {tables.map((t) => <option key={t.id} value={t.id} disabled={t.status === "ocupada"}>Mesa {t.number}{t.status === "ocupada" ? " (ocupada)" : ""}</option>)}
            </select>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {cart.length === 0 ? (
            <div className="grid h-full place-items-center text-center text-sm text-ink-3"><div><ShoppingCart className="mx-auto h-8 w-8 opacity-40" /><p className="mt-2">Toque nos produtos<br />para montar o pedido</p></div></div>
          ) : cart.map((l) => (
            <div key={l.product_id} className="mb-2 flex items-center gap-2 rounded-md border border-border bg-bg p-2">
              <div className="flex-1"><p className="text-sm font-semibold">{l.name}</p><p className="text-xs text-ink-3">{brl(l.unit_price)}</p></div>
              <button onClick={() => setQty(l.product_id, -1)} className="grid h-7 w-7 place-items-center rounded-md border border-border"><Minus className="h-3 w-3" /></button>
              <span className="w-5 text-center text-sm font-semibold">{l.quantity}</span>
              <button onClick={() => setQty(l.product_id, 1)} className="grid h-7 w-7 place-items-center rounded-md border border-border"><Plus className="h-3 w-3" /></button>
            </div>
          ))}
        </div>

        <div className="border-t border-border p-3">
          <div className="mb-2 flex items-center justify-between text-sm"><span className="text-ink-2">Subtotal</span><span className="font-semibold">{brl(subtotal)}</span></div>
          <div className="mb-2 flex items-center justify-between gap-2 text-sm">
            <span className="text-ink-2">Desconto</span>
            <Input type="number" value={discount} onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))} className="h-8 w-24 text-right" />
          </div>
          <div className="mb-3 flex items-center justify-between"><span className="font-semibold">Total</span><span className="font-display text-2xl font-bold text-caramel">{brl(total)}</span></div>
          <Button onClick={place} disabled={placing || !cart.length} className="h-11 w-full">{placing ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Enviar pedido</>}</Button>
        </div>
      </div>

      {/* Trilho de pedidos ativos (KDS leve) */}
      {activeOrders.length > 0 && (
        <div className="hidden w-64 flex-col border-l border-border bg-bg xl:flex">
          <div className="border-b border-border px-4 py-3 text-sm font-semibold">Em andamento <Badge variant="secondary">{activeOrders.length}</Badge></div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {activeOrders.map((o) => {
              const st = ORDER_STATUS.find((s) => s.id === o.status)!;
              return (
                <div key={o.id} className="rounded-md border border-border bg-surface p-3">
                  <div className="flex items-center justify-between"><span className="font-semibold">#{o.number}</span><Badge style={{ background: `${st.color}1a`, color: st.color }}>{st.label}</Badge></div>
                  <p className="mt-0.5 text-xs text-ink-3">{ORDER_CHANNELS.find((c) => c.id === o.channel)?.label} · {brl(o.total)}</p>
                  <div className="mt-2 flex gap-1">
                    {o.status !== "entregue" && <Button size="sm" variant="soft" className="h-7 flex-1 text-xs" onClick={() => advance(o)}><Check className="h-3 w-3" /> Avançar</Button>}
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => start(async () => { await setOrderStatus(o.id, "cancelado"); router.refresh(); })}><X className="h-3 w-3" /></Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
