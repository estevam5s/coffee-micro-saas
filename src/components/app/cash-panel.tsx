"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { brl } from "@/lib/utils";
import { openCash, cashMovement, closeCash } from "@/app/app/cash/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Wallet, ArrowDownCircle, ArrowUpCircle, Lock } from "lucide-react";

export function CashPanel({ session, movements, recent }: { session: any; movements: any[]; recent: any[] }) {
  const router = useRouter();
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [moveAmount, setMoveAmount] = useState(0);
  const [moveDesc, setMoveDesc] = useState("");

  async function run(fn: () => Promise<void>) {
    setLoading(true);
    try { await fn(); router.refresh(); } catch (e: any) { toast.error(e.message); } finally { setLoading(false); }
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-md">
        <div className="rounded-lg border border-border bg-surface p-6 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-lg bg-caramel/10 text-caramel"><Wallet className="h-6 w-6" /></span>
          <h2 className="mt-4 font-display text-xl font-bold">Caixa fechado</h2>
          <p className="mt-1 text-sm text-ink-2">Abra o caixa para começar a registrar vendas.</p>
          <div className="mt-5 space-y-1.5 text-left"><Label>Fundo de troco (R$)</Label><Input type="number" step="0.01" value={amount} onChange={(e) => setAmount(Number(e.target.value))} /></div>
          <Button className="mt-4 w-full" disabled={loading} onClick={() => run(() => openCash(amount))}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Abrir caixa"}</Button>
        </div>
        {recent.length > 0 && <RecentSessions recent={recent} />}
      </div>
    );
  }

  const sup = movements.filter((m) => m.kind === "suprimento").reduce((s, m) => s + Number(m.amount), 0);
  const sang = movements.filter((m) => m.kind === "sangria").reduce((s, m) => s + Number(m.amount), 0);
  const vendas = movements.filter((m) => m.kind === "venda").reduce((s, m) => s + Number(m.amount), 0);
  const expected = Number(session.opening_amount) + sup + vendas - sang;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["Fundo", session.opening_amount], ["Vendas", vendas], ["Suprimentos", sup], ["Sangrias", sang]].map(([l, v]: any) => (
            <div key={l} className="rounded-lg border border-border bg-surface p-4"><p className="text-xs text-ink-3">{l}</p><p className="mt-1 font-display text-xl font-bold">{brl(v)}</p></div>
          ))}
        </div>
        <div className="rounded-lg border border-caramel/30 bg-caramel/5 p-4">
          <p className="text-xs text-ink-2">Saldo esperado em caixa</p>
          <p className="font-display text-3xl font-bold text-caramel">{brl(expected)}</p>
        </div>

        <div className="rounded-lg border border-border bg-surface">
          <div className="border-b border-border px-4 py-3 font-semibold">Movimentações</div>
          <div className="max-h-80 divide-y divide-border overflow-y-auto">
            {movements.length === 0 && <p className="p-6 text-center text-sm text-ink-3">Sem movimentações ainda.</p>}
            {movements.map((m) => (
              <div key={m.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                {m.kind === "sangria" ? <ArrowUpCircle className="h-4 w-4 text-destructive" /> : <ArrowDownCircle className="h-4 w-4 text-success" />}
                <div className="flex-1"><p className="font-medium capitalize">{m.kind}</p>{m.description && <p className="text-xs text-ink-3">{m.description}</p>}</div>
                <span className="font-semibold">{brl(m.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="mb-2 font-semibold">Sangria / Suprimento</p>
          <div className="space-y-2">
            <Input type="number" step="0.01" placeholder="Valor" value={moveAmount || ""} onChange={(e) => setMoveAmount(Number(e.target.value))} />
            <Input placeholder="Descrição" value={moveDesc} onChange={(e) => setMoveDesc(e.target.value)} />
            <div className="grid grid-cols-2 gap-2">
              <Button variant="ghost" size="sm" disabled={loading || !moveAmount} onClick={() => run(async () => { await cashMovement(session.id, "suprimento", moveAmount, moveDesc); setMoveAmount(0); setMoveDesc(""); })}>Suprimento</Button>
              <Button variant="ghost" size="sm" disabled={loading || !moveAmount} onClick={() => run(async () => { await cashMovement(session.id, "sangria", moveAmount, moveDesc); setMoveAmount(0); setMoveDesc(""); })}>Sangria</Button>
            </div>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="mb-2 font-semibold">Fechar caixa</p>
          <Label className="text-xs text-ink-2">Valor contado (R$)</Label>
          <Input type="number" step="0.01" value={amount || ""} onChange={(e) => setAmount(Number(e.target.value))} className="mt-1" />
          <Button variant="destructive" className="mt-3 w-full" disabled={loading} onClick={() => run(async () => { await closeCash(session.id, amount); toast.success("Caixa fechado"); })}><Lock className="h-4 w-4" /> Fechar caixa</Button>
        </div>
      </div>
    </div>
  );
}

function RecentSessions({ recent }: { recent: any[] }) {
  return (
    <div className="mt-6 rounded-lg border border-border bg-surface">
      <div className="border-b border-border px-4 py-3 font-semibold">Fechamentos recentes</div>
      <div className="divide-y divide-border">
        {recent.map((s) => (
          <div key={s.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
            <span className="text-xs text-ink-3">{new Date(s.opened_at).toLocaleDateString("pt-BR")}</span>
            <span className="flex-1">{brl(s.closing_amount ?? s.opening_amount)}</span>
            {s.difference != null && <Badge variant={Math.abs(Number(s.difference)) < 0.01 ? "success" : "warning"}>{Number(s.difference) >= 0 ? "+" : ""}{brl(s.difference)}</Badge>}
          </div>
        ))}
      </div>
    </div>
  );
}
