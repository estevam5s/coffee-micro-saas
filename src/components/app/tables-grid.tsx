"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setTableStatus, addTable } from "@/app/app/tables/actions";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Plus, Users, Clock } from "lucide-react";
import { toast } from "sonner";

type Table = { id: string; number: number; label: string | null; seats: number; status: string; occupied_at: string | null };

const STATUS: Record<string, { label: string; cls: string }> = {
  livre: { label: "Livre", cls: "border-success/40 bg-success/5 text-success" },
  ocupada: { label: "Ocupada", cls: "border-caramel/40 bg-caramel/5 text-caramel" },
  reservada: { label: "Reservada", cls: "border-gold/40 bg-gold/10 text-gold-d" },
  conta: { label: "Conta", cls: "border-ink/30 bg-surface-2 text-ink-2" },
  limpeza: { label: "Limpeza", cls: "border-border bg-surface-2 text-ink-3" },
};

export function TablesGrid({ tables }: { tables: Table[] }) {
  const router = useRouter();
  const [, start] = useTransition();

  function add() {
    const n = tables.length ? Math.max(...tables.map((t) => t.number)) + 1 : 1;
    start(async () => { await addTable(n, 2); router.refresh(); toast.success(`Mesa ${n} criada`); });
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3 text-xs">
        {Object.entries(STATUS).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1.5"><span className={`h-3 w-3 rounded-full border ${v.cls}`} /> {v.label}</span>
        ))}
        <Button size="sm" variant="ghost" className="ml-auto" onClick={add}><Plus className="h-4 w-4" /> Adicionar mesa</Button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {tables.map((t) => {
          const st = STATUS[t.status] ?? STATUS.livre;
          const mins = t.occupied_at ? Math.floor((Date.now() - new Date(t.occupied_at).getTime()) / 60000) : 0;
          return (
            <DropdownMenu key={t.id}>
              <DropdownMenuTrigger className={`flex aspect-square flex-col items-center justify-center rounded-lg border-2 p-3 transition hover:shadow-card ${st.cls}`}>
                <span className="font-display text-3xl font-bold">{t.number}</span>
                <span className="text-[11px] font-semibold">{st.label}</span>
                <span className="mt-1 flex items-center gap-1 text-[10px] opacity-70"><Users className="h-3 w-3" /> {t.seats}{t.occupied_at && <><Clock className="ml-1 h-3 w-3" /> {mins}m</>}</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {Object.entries(STATUS).map(([k, v]) => (
                  <DropdownMenuItem key={k} onClick={() => start(async () => { await setTableStatus(t.id, k); router.refresh(); })}>{v.label}</DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        })}
        {tables.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border-border p-12 text-center text-sm text-ink-3">
            Nenhuma mesa cadastrada. <button onClick={add} className="font-semibold text-caramel hover:underline">Adicionar a primeira</button>
          </div>
        )}
      </div>
    </div>
  );
}
