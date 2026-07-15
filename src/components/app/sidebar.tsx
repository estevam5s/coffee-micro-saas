"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { switchCompany, switchUnit } from "@/app/app/switch-actions";
import { UserMenu } from "@/components/app/user-menu";
import { CoffeeMark } from "@/components/auth/coffee-mark";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  LayoutGrid, UtensilsCrossed, ShoppingCart, Armchair, Wallet, Boxes, Users, Bike,
  LineChart, Sparkles, Settings, Shield, ChevronsUpDown, Check, PanelLeft, Store, LogOut, Home,
} from "lucide-react";

type Lite = { id: string; name: string; slug: string; icon?: string };
type Company = Lite & { plan: string; logo_url: string | null };

const NAV = [
  { href: "/app", label: "Visão geral", icon: LayoutGrid, exact: true },
  { href: "/app/pos", label: "PDV / Pedidos", icon: ShoppingCart },
  { href: "/app/tables", label: "Mesas", icon: Armchair },
  { href: "/app/menu", label: "Cardápio", icon: UtensilsCrossed },
  { href: "/app/cash", label: "Caixa", icon: Wallet },
  { href: "/app/stock", label: "Estoque", icon: Boxes },
  { href: "/app/customers", label: "Clientes", icon: Users },
  { href: "/app/delivery", label: "Delivery", icon: Bike },
  { href: "/app/reports", label: "Relatórios & BI", icon: LineChart },
  { href: "/app/assistant", label: "Assistente IA", icon: Sparkles },
];

export function Sidebar({
  profile, company, companies, unit, units, role,
}: {
  profile: any; company: Company; companies: Company[]; unit: Lite; units: Lite[]; role: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [, start] = useTransition();
  const [open, setOpen] = useState(true);
  const isAdmin = ["admin", "superadmin"].includes(profile?.role);

  const planLabel: Record<string, string> = {
    free: "Free", starter: "Starter", professional: "Pro", business: "Business", franquia: "Franquias", enterprise: "Enterprise",
  };

  if (!open) {
    return (
      <div className="flex h-full w-14 flex-col items-center gap-1 border-r border-border bg-surface py-3">
        <button onClick={() => setOpen(true)} className="rounded-md p-2 hover:bg-accent"><PanelLeft className="h-4 w-4" /></button>
        {NAV.slice(0, 7).map((n) => {
          const active = n.exact ? pathname === n.href : pathname.startsWith(n.href);
          return <Link key={n.href} href={n.href} title={n.label} className={cn("rounded-md p-2", active ? "bg-caramel text-white" : "text-ink-2 hover:bg-accent")}><n.icon className="h-4 w-4" /></Link>;
        })}
      </div>
    );
  }

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-surface">
      {/* Brand + collapse */}
      <div className="flex items-center justify-between px-4 py-3">
        <Link href="/app" className="flex items-center gap-2 font-display text-xl font-bold"><CoffeeMark className="h-6 w-6 text-caramel" /> Côra</Link>
        <button onClick={() => setOpen(false)} className="rounded-md p-1.5 text-ink-3 hover:bg-accent"><PanelLeft className="h-4 w-4" /></button>
      </div>

      {/* Company switcher */}
      <div className="px-2">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex w-full items-center gap-2 rounded-md border border-border bg-bg px-2.5 py-2 text-left text-sm hover:border-caramel/40">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded bg-espresso text-xs text-gold">{company.name.slice(0, 1)}</span>
            <div className="min-w-0 flex-1"><p className="truncate font-semibold leading-tight">{company.name}</p><p className="text-[11px] text-ink-3">{planLabel[company.plan]}</p></div>
            <ChevronsUpDown className="h-3.5 w-3.5 text-ink-3" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Empresas</DropdownMenuLabel>
            {companies.map((c) => (
              <DropdownMenuItem key={c.id} onClick={() => start(async () => { await switchCompany(c.id); router.refresh(); })}>
                <span className="mr-1 grid h-5 w-5 place-items-center rounded bg-surface-2 text-[10px]">{c.name.slice(0, 1)}</span>
                <span className="flex-1 truncate">{c.name}</span>
                {c.id === company.id && <Check className="h-3.5 w-3.5 text-caramel" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Unit switcher */}
      {units.length > 0 && (
        <div className="px-2 pt-2">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-ink-2 hover:bg-accent">
              <Store className="h-3.5 w-3.5" /> <span className="flex-1 truncate">{unit?.name ?? "Unidade"}</span> <ChevronsUpDown className="h-3 w-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuLabel>Unidades</DropdownMenuLabel>
              {units.map((u) => (
                <DropdownMenuItem key={u.id} onClick={() => start(async () => { await switchUnit(u.id); router.refresh(); })}>
                  <Store className="h-3.5 w-3.5" /><span className="flex-1 truncate">{u.name}</span>{u.id === unit?.id && <Check className="h-3.5 w-3.5 text-caramel" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2 pt-3">
        {NAV.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}
              className={cn("flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                active ? "bg-caramel/10 font-semibold text-caramel" : "text-ink-2 hover:bg-accent hover:text-ink")}>
              <item.icon className="h-[18px] w-[18px]" /> {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="space-y-1 border-t border-border p-2">
        {company.plan === "free" && (
          <Link href="/app/billing" className="mb-1 flex items-center gap-2 rounded-md border border-caramel/30 bg-caramel/5 px-3 py-2 text-xs transition-colors hover:bg-caramel/10">
            <Sparkles className="h-4 w-4 text-caramel" /><div className="flex-1"><p className="font-semibold">Fazer upgrade</p><p className="text-ink-3">Libere IA, delivery e BI</p></div>
          </Link>
        )}

        {/* Ações — linhas rotuladas */}
        <Link href="/app/settings" className={cn("flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors", pathname.startsWith("/app/settings") ? "bg-accent font-medium" : "text-ink-2 hover:bg-accent")}>
          <Settings className="h-4 w-4" /> Configurações
        </Link>
        <Link href="/" className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-ink-2 transition-colors hover:bg-accent">
          <Home className="h-4 w-4" /> Voltar ao site
        </Link>
        {isAdmin && (
          <Link href="/admin" className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-caramel transition-colors hover:bg-accent">
            <Shield className="h-4 w-4" /> Painel admin
          </Link>
        )}
        <form action="/auth/signout" method="post">
          <button type="submit" className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-ink-2 transition-colors hover:bg-destructive/10 hover:text-destructive">
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </form>

        {/* Identidade — linha própria */}
        <div className="mt-1 border-t border-border pt-1">
          <UserMenu profile={profile} />
        </div>
      </div>
    </aside>
  );
}
