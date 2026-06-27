"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Lock, KeyRound } from "lucide-react";

export default function ResetPasswordPage() {
  const supabase = createClient();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirm) return toast.error("As senhas não coincidem.");
    if (password.length < 6) return toast.error("A senha deve ter ao menos 6 caracteres.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Senha alterada com sucesso!");
    router.push("/app"); router.refresh();
  }

  return (
    <div className="grid min-h-screen place-items-center bg-bg p-6">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 grid h-12 w-12 place-items-center rounded-lg bg-caramel text-white"><KeyRound className="h-5 w-5" /></span>
          <h1 className="font-display text-2xl font-bold">Definir nova senha</h1>
          <p className="mt-1 text-sm text-ink-2">Escolha uma senha forte para sua conta.</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          {[["Nova senha", password, setPassword], ["Confirmar senha", confirm, setConfirm]].map(([label, val, set]: any) => (
            <div key={label} className="space-y-1.5">
              <Label className="text-xs text-ink-2">{label}</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
                <Input type="password" value={val} onChange={(e) => set(e.target.value)} className="pl-9" placeholder="••••••••" required />
              </div>
            </div>
          ))}
          <Button type="submit" disabled={loading} className="h-11 w-full">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Alterar senha"}</Button>
        </form>
      </div>
    </div>
  );
}
