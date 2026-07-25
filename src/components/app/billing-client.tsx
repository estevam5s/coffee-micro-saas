"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/app/page-header";
import { Check, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

export function BillingClient({ plans, current, aiUsage }: { plans: any[]; current: any; aiUsage: any }) {
  const [yearly, setYearly] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  async function checkout(slug: string) {
    setLoading(slug);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, interval: yearly ? "year" : "month" }) });
      const json = await res.json();
      if (json.url) window.location.href = json.url; else throw new Error(json.error || "Erro");
    } catch (e: any) { toast.error(e.message); setLoading(null); }
  }
  async function portal() {
    setLoading("portal");
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const json = await res.json();
      if (json.url) window.location.href = json.url; else throw new Error(json.error || "Erro");
    } catch (e: any) { toast.error(e.message); setLoading(null); }
  }

  const usedPct = aiUsage.limit < 0 ? 0 : Math.min(100, Math.round((aiUsage.used / aiUsage.limit) * 100));

  return (
    <div>
      <PageHeader title="Plano & Faturamento" />
      <div className="space-y-6 p-6">
        <div className="rounded-lg border border-border bg-surface p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-xl font-bold capitalize">{current.slug}</span>
                {current.inTrial && <Badge variant="warning">Trial · até {new Date(current.trialEndsAt).toLocaleDateString("pt-BR")}</Badge>}
                {current.status === "active" && <Badge variant="success">Ativo</Badge>}
              </div>
              <p className="mt-1 text-sm text-ink-2">Seu plano atual e uso do período.</p>
            </div>
            {current.slug !== "free" && <Button variant="ghost" onClick={portal} disabled={loading === "portal"}>{loading === "portal" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Gerenciar assinatura"}</Button>}
          </div>
          <div className="mt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5"><Sparkles className="h-4 w-4 text-caramel" /> Ações de IA</span>
              <span className="text-ink-2">{aiUsage.used}{aiUsage.limit < 0 ? "" : ` / ${aiUsage.limit}`}</span>
            </div>
            {aiUsage.limit > 0 ? <Progress value={usedPct} className="mt-2" /> : <p className="mt-1 text-xs text-ink-3">Ilimitado neste plano</p>}
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 text-sm">
          <span className={!yearly ? "font-semibold" : "text-ink-3"}>Mensal</span>
          <button onClick={() => setYearly(!yearly)} className="relative h-6 w-11 rounded-pill bg-surface-2"><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-caramel transition-all ${yearly ? "left-[22px]" : "left-0.5"}`} /></button>
          <span className={yearly ? "font-semibold" : "text-ink-3"}>Anual <span className="text-caramel">−2 meses</span></span>
        </div>

        <div className="grid gap-4 lg:grid-cols-3 xl:grid-cols-5">
          {plans.filter((p) => p.slug !== "enterprise").map((p) => {
            const price = yearly ? Math.round(p.price_yearly / 12) : p.price_monthly;
            const isCurrent = p.slug === current.slug;
            return (
              <div key={p.slug} className={`flex flex-col rounded-lg border p-5 ${p.is_featured ? "border-caramel shadow-lift" : "border-border bg-surface"}`}>
                <h3 className="font-display font-bold">{p.name}</h3>
                <div className="mt-2 flex items-end gap-1"><span className="font-display text-3xl font-bold">R${price}</span><span className="mb-1 text-xs text-ink-3">/mês</span></div>
                <Button className="mt-4" disabled={isCurrent || loading === p.slug || p.slug === "free"} variant={p.is_featured ? "primary" : "ghost"} onClick={() => checkout(p.slug)}>
                  {loading === p.slug ? <Loader2 className="h-4 w-4 animate-spin" /> : isCurrent ? "Plano atual" : p.slug === "free" ? "Grátis" : "Assinar"}
                </Button>
                <ul className="mt-5 space-y-2 text-xs">{(p.features as string[]).slice(0, 6).map((f) => <li key={f} className="flex gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-caramel" />{f}</li>)}</ul>
              </div>
            );
          })}
        </div>
        <p className="text-center text-xs text-ink-3">Reembolso integral em até 7 dias. Cancele quando quiser.</p>
      </div>
    </div>
  );
}
