"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { brl } from "@/lib/utils";
import { createCategory, deleteCategory, upsertProduct, toggleProduct, deleteProduct } from "@/app/app/menu/actions";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, UtensilsCrossed, FolderPlus } from "lucide-react";

type Cat = { id: string; name: string; icon: string };
type Prod = { id: string; name: string; description: string | null; price: number; cost: number; available: boolean; category_id: string | null };

export function MenuManager({ categories, products }: { categories: Cat[]; products: Prod[] }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [editing, setEditing] = useState<Partial<Prod> | null>(null);
  const [saving, setSaving] = useState(false);

  function addCategory() {
    const name = prompt("Nome da categoria"); if (!name) return;
    const icon = prompt("Emoji (opcional)", "☕") || "☕";
    start(async () => { await createCategory(name, icon); router.refresh(); toast.success("Categoria criada"); });
  }

  async function save() {
    if (!editing?.name) return toast.error("Informe o nome do produto");
    setSaving(true);
    try {
      await upsertProduct({
        id: editing.id, category_id: editing.category_id ?? null, name: editing.name!,
        description: editing.description ?? "", price: Number(editing.price) || 0, cost: Number(editing.cost) || 0,
        available: editing.available ?? true,
      });
      toast.success("Produto salvo"); setEditing(null); router.refresh();
    } catch (e: any) { toast.error(e.message); } finally { setSaving(false); }
  }

  return (
    <div>
      <PageHeader title="Cardápio" subtitle={`${products.length} produtos · ${categories.length} categorias`}
        action={
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={addCategory}><FolderPlus className="h-4 w-4" /> Categoria</Button>
            <Button size="sm" onClick={() => setEditing({ available: true, price: 0, category_id: categories[0]?.id ?? null })}><Plus className="h-4 w-4" /> Produto</Button>
          </div>
        } />

      <div className="space-y-8 p-6">
        {categories.length === 0 && products.length === 0 && (
          <div className="rounded-lg border border-dashed border-border p-12 text-center">
            <UtensilsCrossed className="mx-auto h-8 w-8 text-ink-3" />
            <p className="mt-3 font-semibold">Seu cardápio está vazio</p>
            <p className="text-sm text-ink-2">Crie uma categoria e adicione seus produtos.</p>
            <Button className="mt-4" onClick={addCategory}><FolderPlus className="h-4 w-4" /> Criar categoria</Button>
          </div>
        )}

        {categories.map((cat) => {
          const items = products.filter((p) => p.category_id === cat.id);
          return (
            <section key={cat.id}>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="font-display text-xl font-semibold">{cat.icon} {cat.name}</h2>
                <Badge variant="secondary">{items.length}</Badge>
                <button onClick={() => start(async () => { if (confirm(`Excluir categoria "${cat.name}"?`)) { await deleteCategory(cat.id); router.refresh(); } })} className="ml-auto text-ink-3 hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((p) => (
                  <div key={p.id} className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{p.name}</p>
                        {!p.available && <Badge variant="destructive">Indisponível</Badge>}
                      </div>
                      {p.description && <p className="mt-0.5 line-clamp-2 text-xs text-ink-2">{p.description}</p>}
                      <p className="mt-1.5 font-display text-lg font-bold text-caramel">{brl(p.price)}</p>
                      {p.cost > 0 && <p className="text-[11px] text-ink-3">Custo {brl(p.cost)} · margem {Math.round((1 - p.cost / p.price) * 100) || 0}%</p>}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Switch checked={p.available} onCheckedChange={(v) => start(async () => { await toggleProduct(p.id, v); router.refresh(); })} />
                      <div className="flex gap-1">
                        <button onClick={() => setEditing(p)} className="rounded p-1 text-ink-3 hover:text-caramel"><Pencil className="h-3.5 w-3.5" /></button>
                        <button onClick={() => start(async () => { if (confirm("Excluir produto?")) { await deleteProduct(p.id); router.refresh(); } })} className="rounded p-1 text-ink-3 hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  </div>
                ))}
                {items.length === 0 && <p className="text-sm text-ink-3">Nenhum produto nesta categoria.</p>}
              </div>
            </section>
          );
        })}

        {/* produtos sem categoria */}
        {products.filter((p) => !p.category_id).length > 0 && (
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold">Sem categoria</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {products.filter((p) => !p.category_id).map((p) => (
                <div key={p.id} className="rounded-lg border border-border bg-surface p-4"><p className="font-semibold">{p.name}</p><p className="font-display text-lg font-bold text-caramel">{brl(p.price)}</p></div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Edit dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?.id ? "Editar produto" : "Novo produto"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>Nome</Label><Input value={editing?.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Cappuccino" /></div>
            <div className="space-y-1.5"><Label>Descrição</Label><Textarea rows={2} value={editing?.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Espresso, leite vaporizado e espuma cremosa" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Preço (R$)</Label><Input type="number" step="0.01" value={editing?.price ?? 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Custo (R$)</Label><Input type="number" step="0.01" value={editing?.cost ?? 0} onChange={(e) => setEditing({ ...editing, cost: Number(e.target.value) })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Categoria</Label>
              <select value={editing?.category_id ?? ""} onChange={(e) => setEditing({ ...editing, category_id: e.target.value || null })} className="h-11 w-full rounded-md border border-border bg-surface px-3 text-sm">
                <option value="">Sem categoria</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2"><Switch checked={editing?.available ?? true} onCheckedChange={(v) => setEditing({ ...editing, available: v })} /><Label>Disponível para venda</Label></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
            <Button onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
