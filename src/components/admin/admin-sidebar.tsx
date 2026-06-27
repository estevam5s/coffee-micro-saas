"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { UserMenu } from "@/components/app/user-menu";
import { CoffeeMark } from "@/components/auth/coffee-mark";
import {
  LayoutDashboard, Building2, Network, Users, Layers, CreditCard, Receipt, BarChart3,
  ShieldCheck, ScrollText, Sparkles, Flag, Activity, LifeBuoy, Settings, ArrowLeft,
} from "lucide-react";

const MODULES = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/companies", label: "Empresas", icon: Building2 },
  { href: "/admin/franchises", label: "Franquias", icon: Network },
  { href: "/admin/users", label: "Usuários", icon: Users },
  { href: "/admin/plans", label: "Planos", icon: Layers },
  { href: "/admin/subscriptions", label: "Assinaturas", icon: CreditCard },
  { href: "/admin/payments", label: "Pagamentos", icon: Receipt },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/audit", label: "Auditoria", icon: ShieldCheck },
  { href: "/admin/logs", label: "Logs", icon: ScrollText },
  { href: "/admin/ai", label: "Inteligência Artificial", icon: Sparkles },
  { href: "/admin/flags", label: "Feature Flags", icon: Flag },
  { href: "/admin/monitoring", label: "Monitoramento", icon: Activity },
  { href: "/admin/support", label: "Suporte", icon: LifeBuoy },
  { href: "/admin/settings", label: "Configurações", icon: Settings },
];

export function AdminSidebar({ profile }: { profile: any }) {
  const pathname = usePathname();
  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <CoffeeMark className="h-6 w-6 text-caramel" />
        <div className="leading-tight"><p className="font-display text-lg font-bold">Côra</p><p className="text-[11px] text-ink-3">Painel Admin</p></div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {MODULES.map((m) => {
          const active = m.exact ? pathname === m.href : pathname.startsWith(m.href);
          return (
            <Link key={m.href} href={m.href} className={cn("flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors", active ? "bg-caramel/10 font-semibold text-caramel" : "text-ink-2 hover:bg-accent hover:text-ink")}>
              <m.icon className="h-[18px] w-[18px]" /> {m.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border p-2">
        <Link href="/app" className="mb-2 flex items-center gap-2 rounded-md px-2.5 py-2 text-sm text-ink-2 hover:bg-accent"><ArrowLeft className="h-4 w-4" /> Voltar ao app</Link>
        <UserMenu profile={profile} />
      </div>
    </aside>
  );
}
