import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { LEGAL, APP_NAME } from "@/lib/legal";

export function generateStaticParams() {
  return Object.keys(LEGAL).map((doc) => ({ doc }));
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const { doc: key } = await params;
  const doc = LEGAL[key];
  return (
    <main className="min-h-screen bg-bg text-ink">
      <div className="mx-auto max-w-3xl px-6 py-16">
        {!doc ? (
          <p className="text-ink-2">Documento não encontrado.</p>
        ) : (
          <>
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-ink-2 transition-colors hover:text-caramel">
              <ArrowLeft className="size-4" /> Voltar ao site
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold text-ink">{doc.title}</h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-500"><Lock className="size-3" /> SSL Secured</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-caramel/40 bg-caramel/10 text-caramel-d px-2.5 py-1 text-xs font-semibold"><ShieldCheck className="size-3" /> LGPD Compliant</span>
            </div>
            <p className="mt-2 text-sm text-ink-3">{APP_NAME} · Atualizado em {doc.updated}</p>
            <div className="mt-8 space-y-8">
              {doc.sections.map((s) => (
                <section key={s.h}>
                  <h2 className="text-lg font-semibold text-ink">{s.h}</h2>
                  {s.p.map((p, i) => (
                    <p key={i} className="mt-2 text-sm leading-relaxed text-ink-2">{p}</p>
                  ))}
                </section>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
