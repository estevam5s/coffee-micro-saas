import { requireUser } from "@/lib/data/context";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { createCompanyAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CoffeeMark } from "@/components/auth/coffee-mark";
import { Store, ArrowRight } from "lucide-react";

export const metadata = { title: "Configurar cafeteria" };

export default async function OnboardingPage() {
  const { user } = await requireUser();
  const supabase = createClient();
  const { count } = await supabase.from("memberships").select("*", { count: "exact", head: true }).eq("user_id", user.id);
  if ((count ?? 0) > 0) redirect("/app");

  return (
    <div className="grid min-h-screen place-items-center bg-bg px-6 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-8 text-center">
          <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-lg bg-espresso text-gold"><CoffeeMark className="h-7 w-7" /></span>
          <p className="kicker justify-center">Bem-vindo à Côra</p>
          <h1 className="mt-3 font-display text-3xl font-bold">Vamos abrir sua cafeteria</h1>
          <p className="mt-2 text-sm text-ink-2">Crie seu ambiente. Você pode adicionar mais unidades e equipe depois.</p>
        </div>

        <form action={createCompanyAction} className="space-y-4 rounded-lg border border-border bg-surface p-6 shadow-card">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nome da cafeteria</Label>
            <div className="relative">
              <Store className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
              <Input id="name" name="name" placeholder="Ex.: Côra Café Artesanal" className="pl-9" required autoFocus />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="unit">Nome da primeira unidade</Label>
            <Input id="unit" name="unit" placeholder="Unidade Principal" defaultValue="Unidade Principal" />
          </div>
          <Button type="submit" className="h-11 w-full">Criar e começar <ArrowRight className="h-4 w-4" /></Button>
          <p className="text-center text-xs text-ink-3">Inclui 14 dias com todos os recursos. Sem cartão de crédito.</p>
        </form>
      </div>
    </div>
  );
}
