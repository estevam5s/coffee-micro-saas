import Link from "next/link";
import { Sparkles } from "lucide-react";

export function TrialBanner({ company }: { company: { plan: string; trial_ends_at: string | null } }) {
  if (company.plan !== "free" || !company.trial_ends_at) return null;
  const ends = new Date(company.trial_ends_at).getTime();
  const days = Math.ceil((ends - Date.now()) / 86400000);
  if (days <= 0) {
    return (
      <div className="flex items-center justify-center gap-2 bg-espresso px-4 py-2 text-center text-xs text-on-dark">
        Seu período de teste terminou. <Link href="/app/billing" className="font-semibold text-gold underline">Escolha um plano</Link> para liberar tudo.
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-2 bg-caramel/10 px-4 py-2 text-center text-xs text-caramel">
      <Sparkles className="h-3.5 w-3.5" /> {days} {days === 1 ? "dia restante" : "dias restantes"} no teste completo.
      <Link href="/app/billing" className="font-semibold underline">Ver planos</Link>
    </div>
  );
}
