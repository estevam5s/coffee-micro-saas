"use client";

import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { FeedbackWidget } from "@/components/feedback-widget";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CoffeeMark } from "@/components/auth/coffee-mark";
import {
  Store, Armchair, Bike, Boxes, Sparkles, BarChart3, Wallet, Users, QrCode,
  Check, ArrowRight, Menu, X, Star, Coffee, ChefHat,
} from "lucide-react";

type Plan = {
  slug: string; name: string; description: string;
  price_monthly: number; price_yearly: number; features: string[]; is_featured: boolean;
};

const fade = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.6, ease: [0.22, 0.61, 0.36, 1] } }),
};

export function Landing({ plans, isAuthed }: { plans: Plan[]; isAuthed: boolean }) {
  const [yearly, setYearly] = useState(false);
  const [menu, setMenu] = useState(false);
  const cta = isAuthed ? "/app" : "/login";

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menu]);

  return (
    <div className="relative overflow-x-hidden bg-bg">
      {/* NAV */}
      <header className="sticky top-0 z-50 glass border-b border-border/60">
        <nav className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-2xl font-bold">
            <CoffeeMark className="h-7 w-7 text-caramel" /> Côra
          </Link>
          <div className="hidden items-center gap-8 text-sm text-ink-2 md:flex">
            <a href="#recursos" className="hover:text-ink">Recursos</a>
            <a href="#ia" className="hover:text-ink">IA</a>
            <a href="#precos" className="hover:text-ink">Preços</a>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            {isAuthed ? <Button asChild size="sm"><Link href="/app">Dashboard</Link></Button> : <><Button asChild variant="ghost" size="sm"><Link href="/login">Entrar</Link></Button><Button asChild size="sm"><Link href="/login">Começar grátis</Link></Button></>}
          </div>
          <button className="md:hidden" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X /> : <Menu />}</button>
        </nav>
        {/* menu mobile FULL-SCREEN (ocupa a tela toda) */}
        {menu && (
          <div className="fixed inset-0 z-50 flex min-h-dvh w-full flex-col bg-bg px-5 py-4 md:hidden">
            <div className="flex items-center justify-between">
              <Link href="/" onClick={() => setMenu(false)} className="flex items-center gap-2 font-display text-2xl font-bold"><CoffeeMark className="h-7 w-7 text-caramel" /> Côra</Link>
              <button onClick={() => setMenu(false)} aria-label="Fechar menu" className="grid size-12 place-items-center rounded-full text-ink"><X className="size-8" strokeWidth={2.5} /></button>
            </div>
            <div className="flex flex-1 flex-col justify-between pb-8 pt-14">
              <nav className="flex flex-col gap-8">
                {[["#recursos", "Recursos"], ["#ia", "IA"], ["#precos", "Preços"]].map(([href, label]) => (
                  <a key={href} href={href} onClick={() => setMenu(false)} className="text-4xl font-semibold leading-none text-ink transition-opacity hover:opacity-70">{label}</a>
                ))}
              </nav>
              <div className="flex flex-col gap-3">
                {isAuthed ? (
                  <Button asChild className="h-16 rounded-2xl text-xl"><Link href="/app" onClick={() => setMenu(false)}>Dashboard</Link></Button>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMenu(false)} className="flex h-14 items-center justify-center rounded-2xl border border-border text-lg font-medium text-ink">Entrar</Link>
                    <Button asChild className="h-16 rounded-2xl text-xl"><Link href="/login" onClick={() => setMenu(false)}>Começar grátis</Link></Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="container relative pb-16 pt-20 text-center">
        <motion.div initial="hidden" animate="show" variants={fade}>
          <span className="inline-flex items-center gap-2 rounded-pill border border-border bg-surface/70 px-4 py-1.5 text-xs font-semibold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-caramel" /> Novo: previsão de vendas com IA
          </span>
        </motion.div>
        <motion.h1 initial="hidden" animate="show" custom={1} variants={fade}
          className="mx-auto mt-6 max-w-4xl font-display text-5xl font-semibold leading-[1.04] tracking-tight md:text-7xl">
          A gestão da sua cafeteria, <em className="italic text-caramel">do grão ao caixa.</em>
        </motion.h1>
        <motion.p initial="hidden" animate="show" custom={2} variants={fade} className="mx-auto mt-6 max-w-2xl text-lg text-ink-2">
          PDV, cardápio, mesas, estoque, delivery, financeiro e inteligência artificial — a operação inteira da sua
          cafeteria num só lugar. Feito para crescer de uma loja a uma rede de franquias.
        </motion.p>
        <motion.div initial="hidden" animate="show" custom={3} variants={fade} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12 px-7"><Link href={cta}>Começar grátis <ArrowRight className="h-4 w-4" /></Link></Button>
          <Button asChild size="lg" variant="ghost" className="h-12 px-7"><a href="#recursos">Ver recursos</a></Button>
        </motion.div>
        <p className="mt-4 text-xs text-ink-3">14 dias com todos os recursos · Sem cartão de crédito</p>

        {/* App preview */}
        <motion.div initial={{ opacity: 0, y: 40, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.8, ease: [0.22, 0.61, 0.36, 1] }} className="mx-auto mt-16 max-w-5xl">
          <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-lift">
            <div className="flex items-center gap-1.5 border-b border-border bg-surface-2/60 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-[#e07a5f]" /><span className="h-3 w-3 rounded-full bg-gold" /><span className="h-3 w-3 rounded-full bg-[#81b29a]" />
              <span className="ml-3 text-xs text-ink-3">Côra — Unidade Principal / PDV</span>
            </div>
            <div className="grid grid-cols-12 text-left">
              <div className="col-span-3 hidden border-r border-border bg-surface-2/40 p-4 text-sm md:block">
                {["☕ Cafés", "🥤 Geladas", "🍰 Doces", "🥐 Salgados"].map((s) => (
                  <div key={s} className="rounded-md px-2 py-1.5 hover:bg-accent">{s}</div>
                ))}
              </div>
              <div className="col-span-12 p-6 md:col-span-9">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {[["Espresso", "ph-espresso", "R$ 7"], ["Cappuccino", "ph-crema", "R$ 12"], ["Latte", "ph-latte", "R$ 13"], ["Cold Brew", "ph-espresso", "R$ 14"], ["Matchá", "ph-green", "R$ 15"], ["Mocha", "ph-crema", "R$ 14"]].map(([n, ph, p]) => (
                    <div key={n} className="rounded-md border border-border bg-surface p-3">
                      <div className={`mb-2 h-14 rounded ${ph}`} />
                      <p className="text-sm font-semibold">{n}</p><p className="text-xs text-caramel">{p}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* FEATURES */}
      <section id="recursos" className="container py-24">
        <SectionHead eyebrow="Plataforma completa" title="Tudo o que a sua operação precisa" sub="Do balcão ao BI, num sistema só — bonito e rápido." />
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Feature className="md:col-span-2" icon={Store} title="PDV multicanal" desc="Balcão, mesa, delivery, retirada, drive-thru, QR Code e autoatendimento. Status de pedido em tempo real." />
          <Feature icon={Armchair} title="Mesas & reservas" desc="Mapa interativo, divisão de conta, transferência e tempo de ocupação." />
          <Feature icon={Boxes} title="Estoque inteligente" desc="Ingredientes, receitas, CMV, baixa automática e alertas de mínimo." />
          <Feature icon={Wallet} title="Caixa & financeiro" desc="Abertura/fechamento, sangria, PIX, cartão, DRE e fluxo de caixa." className="md:col-span-2" />
          <Feature icon={Bike} title="Delivery próprio" desc="Zonas, taxas, entregadores e rastreamento." className="md:col-span-2" />
          <Feature icon={Users} title="Clientes & fidelidade" desc="CRM, cashback, cupons e segmentação." />
        </div>
      </section>

      {/* AI band */}
      <section id="ia" className="relative band-espresso py-24">
        <div className="container grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="kicker !text-gold">Inteligência artificial</p>
            <h2 className="mt-4 font-display text-[2.6rem] font-semibold leading-tight text-on-dark">A IA que entende de café e de caixa</h2>
            <p className="mt-4 text-on-dark-2">
              Previsão de vendas e demanda, sugestão de compras e preços, geração de promoções e um assistente que
              responde sobre o seu negócio em linguagem natural.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                { i: BarChart3, t: "Previsão de faturamento e demanda" },
                { i: Boxes, t: "Sugestão de compras e reposição de estoque" },
                { i: Sparkles, t: "Promoções e campanhas geradas por IA" },
                { i: Coffee, t: "Análise de desperdício e lucratividade" },
              ].map(({ i: Icon, t }) => (
                <li key={t} className="flex items-center gap-3 text-sm text-on-dark/90">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-on-dark/10 text-gold"><Icon className="h-4 w-4" /></span>{t}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-on-dark/10 bg-on-dark/[0.04] p-5">
            <div className="space-y-3 text-sm">
              <div className="ml-auto w-fit max-w-[80%] rounded-xl rounded-br-sm bg-caramel px-4 py-2 text-white">Como foi o movimento esta semana?</div>
              <div className="w-fit max-w-[92%] rounded-xl rounded-bl-sm bg-on-dark/10 px-4 py-3 text-on-dark">
                <p className="font-semibold text-gold">+18% vs. semana passada ☕</p>
                <p className="mt-1 text-on-dark-2">Pico nas quintas 8–10h. Cappuccino liderou (32% das vendas). Sugiro repor leite e grãos até quarta para não faltar.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="precos" className="container py-24">
        <SectionHead eyebrow="Preços" title="Comece grátis, cresça sem trocar de sistema" sub="De uma cafeteria a uma rede de franquias." />
        <div className="mt-8 flex items-center justify-center gap-3 text-sm">
          <span className={!yearly ? "font-semibold" : "text-ink-3"}>Mensal</span>
          <button onClick={() => setYearly(!yearly)} className="relative h-6 w-11 rounded-pill bg-surface-2">
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-caramel transition-all ${yearly ? "left-[22px]" : "left-0.5"}`} />
          </button>
          <span className={yearly ? "font-semibold" : "text-ink-3"}>Anual <span className="text-caramel">−2 meses</span></span>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3 xl:grid-cols-5">
          {plans.filter((p) => p.slug !== "enterprise").map((p) => {
            const price = yearly ? Math.round(p.price_yearly / 12) : p.price_monthly;
            return (
              <div key={p.slug} className={`relative flex flex-col rounded-xl border p-6 ${p.is_featured ? "border-caramel shadow-lift" : "border-border bg-surface"}`}>
                {p.is_featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-pill bg-caramel px-3 py-1 text-xs font-semibold text-white">Mais popular</span>}
                <h3 className="font-display text-lg font-bold">{p.name}</h3>
                <p className="mt-1 text-xs text-ink-2">{p.description}</p>
                <div className="mt-4 flex items-end gap-1">
                  <span className="font-display text-4xl font-bold">{price === 0 ? "R$0" : `R$${price}`}</span><span className="mb-1 text-xs text-ink-3">/mês</span>
                </div>
                <Button asChild className="mt-5" variant={p.is_featured ? "primary" : "ghost"}>
                  <Link href={cta}>{p.slug === "free" ? "Começar grátis" : "Assinar"}</Link>
                </Button>
                <ul className="mt-6 space-y-2 text-xs">
                  {p.features.slice(0, 6).map((f) => <li key={f} className="flex gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-caramel" />{f}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-center text-sm text-ink-2">Precisa de SLA e integrações sob medida? <Link href={cta} className="font-semibold text-caramel hover:underline">Fale com vendas (Enterprise)</Link></p>
      </section>

      {/* CTA */}
      <section className="container pb-24">
        <div className="relative overflow-hidden rounded-xl band-espresso px-8 py-16 text-center">
          <div className="relative">
            <div className="mb-4 flex justify-center gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-5 w-5 fill-gold text-gold" />)}</div>
            <h2 className="font-display text-[2.6rem] font-semibold text-on-dark">Pronto para servir com mais controle?</h2>
            <p className="mx-auto mt-3 max-w-xl text-on-dark-2">Grátis para começar. 14 dias com todos os recursos ao se cadastrar.</p>
            <Button asChild size="lg" variant="gold" className="mt-8 h-12 px-8"><Link href={cta}>Criar conta grátis <ArrowRight className="h-4 w-4" /></Link></Button>
          </div>
        </div>
      </section>

      <FeedbackWidget />
      <SiteFooter />
    </div>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={fade} className="mx-auto max-w-2xl text-center">
      <p className="kicker justify-center">{eyebrow}</p>
      <h2 className="mt-3 font-display text-[2.6rem] font-semibold leading-tight tracking-tight">{title}</h2>
      <p className="mt-3 text-ink-2">{sub}</p>
    </motion.div>
  );
}

function Feature({ icon: Icon, title, desc, className = "" }: { icon: any; title: string; desc: string; className?: string }) {
  return (
    <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} variants={fade}
      className={`group rounded-xl border border-border bg-surface p-6 transition hover:border-caramel/40 hover:shadow-card ${className}`}>
      <span className="grid h-12 w-12 place-items-center rounded-lg bg-surface-2 text-caramel transition group-hover:bg-caramel group-hover:text-white"><Icon className="h-5 w-5" /></span>
      <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-ink-2">{desc}</p>
    </motion.div>
  );
}
