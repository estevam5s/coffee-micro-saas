import { requireCompany } from "@/lib/data/context";
import { streamChat, hasAIKey } from "@/lib/ai/provider";
import { getEffectivePlan, checkUsage, incrementUsage } from "@/lib/billing/limits";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const { company, user, supabase } = await requireCompany();
  if (!hasAIKey()) return Response.json({ error: "IA ainda não configurada neste ambiente. Adicione ANTHROPIC_API_KEY ou OPENAI_API_KEY." }, { status: 503 });

  const { messages } = (await req.json()) as { messages: { role: "user" | "assistant"; content: string }[] };

  const plan = await getEffectivePlan(company.id);
  const usage = await checkUsage(company.id, "ai_actions", plan.limits.ai_actions);
  if (!usage.allowed) return Response.json({ error: `Limite de ${usage.limit} ações de IA/mês atingido no plano ${plan.slug}. Faça upgrade.` }, { status: 402 });

  // Contexto do negócio (últimos 30 dias)
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const [{ data: orders }, { data: items }, { count: productCount }, { data: lowStock }] = await Promise.all([
    supabase.from("orders").select("total,status,channel,created_at").eq("company_id", company.id).gte("created_at", since),
    supabase.from("order_items").select("name,quantity,total,orders!inner(company_id,created_at)").eq("orders.company_id", company.id).gte("orders.created_at", since).limit(1000),
    supabase.from("products").select("*", { count: "exact", head: true }).eq("company_id", company.id),
    supabase.from("ingredients").select("name,quantity,min_quantity").eq("company_id", company.id).limit(200),
  ]);

  const valid = (orders ?? []).filter((o: any) => o.status !== "cancelado");
  const revenue = valid.reduce((s: number, o: any) => s + Number(o.total), 0);
  const prodMap: Record<string, number> = {};
  (items ?? []).forEach((it: any) => { prodMap[it.name] = (prodMap[it.name] || 0) + Number(it.total); });
  const top = Object.entries(prodMap).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, v]) => `${n}: R$${v.toFixed(2)}`).join("; ");
  const low = (lowStock ?? []).filter((i: any) => Number(i.quantity) <= Number(i.min_quantity)).map((i: any) => i.name).join(", ");

  const context = `Empresa: ${company.name}
Período: últimos 30 dias.
Faturamento: R$${revenue.toFixed(2)} em ${valid.length} pedidos (ticket médio R$${valid.length ? (revenue / valid.length).toFixed(2) : "0"}).
Produtos cadastrados: ${productCount ?? 0}.
Mais vendidos: ${top || "sem dados"}.
Insumos em nível mínimo: ${low || "nenhum"}.`;

  const system = `Você é o assistente de gestão da Côra, um SaaS para cafeterias. Responda em português do Brasil, de forma objetiva e prática, em Markdown curto. Use os DADOS DO NEGÓCIO abaixo para previsões de vendas, sugestões de compras, análise de desperdício/lucratividade e insights acionáveis. Quando não houver dados, oriente o usuário a registrar pedidos/estoque.

DADOS DO NEGÓCIO:
${context}`;

  let stream: ReadableStream<Uint8Array>;
  try {
    stream = await streamChat([{ role: "system", content: system }, ...messages.map((m) => ({ role: m.role, content: m.content }))], { temperature: 0.5, maxTokens: 1100 });
  } catch (e: any) {
    return Response.json({ error: e.message }, { status: 500 });
  }

  incrementUsage(company.id, "ai_actions").catch(() => {});
  supabase.from("ai_usage").insert({ company_id: company.id, user_id: user.id, feature: "assistant" }).then(() => {}, () => {});

  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" } });
}
