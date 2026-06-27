import { Suspense } from "react";
import Link from "next/link";
import { AuthForm } from "@/components/auth/auth-form";
import { CoffeeMark } from "@/components/auth/coffee-mark";
import { Store, Sparkles, BarChart3, Bike } from "lucide-react";

export const metadata = { title: "Entrar" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand band — espresso */}
      <div className="relative hidden overflow-hidden band-espresso p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 opacity-[0.5]"
          style={{ background: "radial-gradient(40% 50% at 85% 75%, rgba(194,163,107,.16), transparent 70%), radial-gradient(35% 45% at 12% 20%, rgba(164,99,58,.22), transparent 70%)" }} />
        <Link href="/" className="relative z-10 flex items-center gap-2.5 font-display text-2xl font-bold text-on-dark">
          <CoffeeMark className="h-8 w-8 text-gold" /> Côra
        </Link>
        <div className="relative z-10 max-w-md">
          <p className="kicker !text-gold">Gestão para cafeterias</p>
          <h2 className="mt-4 font-display text-[2.8rem] font-semibold leading-[1.08] text-on-dark">
            Cada xícara servida, <em className="italic text-gold">cada número no lugar.</em>
          </h2>
          <p className="mt-4 text-on-dark-2">
            PDV, cardápio, mesas, estoque, delivery, financeiro e IA — a operação inteira da sua cafeteria num só lugar.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-on-dark/90">
            {[
              { icon: Store, t: "PDV completo: balcão, mesa, delivery e QR Code" },
              { icon: Sparkles, t: "IA: previsão de vendas, compras e insights" },
              { icon: BarChart3, t: "Business Intelligence em tempo real" },
              { icon: Bike, t: "Delivery, fidelidade e cashback" },
            ].map(({ icon: Icon, t }) => (
              <li key={t} className="flex items-center gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-on-dark/10 text-gold"><Icon className="h-4 w-4" /></span>{t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 text-xs text-on-dark-2">© {new Date().getFullYear()} Côra · Café SaaS</p>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center bg-bg p-6 lg:p-12">
        <Suspense><AuthForm /></Suspense>
      </div>
    </div>
  );
}
