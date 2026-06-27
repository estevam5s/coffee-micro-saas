import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { PlanLimits, PlanSlug } from "@/lib/constants";

export type EffectivePlan = {
  slug: PlanSlug; status: string; inTrial: boolean; trialEndsAt: string | null; limits: PlanLimits;
};

const FALLBACK: Record<PlanSlug, PlanLimits> = {
  free: { units: 1, users: 1, products: 50, orders_month: 100, ai_actions: 20 },
  starter: { units: 1, users: 3, products: 300, orders_month: -1, ai_actions: 200 },
  professional: { units: 2, users: 10, products: -1, orders_month: -1, ai_actions: 2000 },
  business: { units: 10, users: -1, products: -1, orders_month: -1, ai_actions: -1 },
  franquia: { units: -1, users: -1, products: -1, orders_month: -1, ai_actions: -1 },
  enterprise: { units: -1, users: -1, products: -1, orders_month: -1, ai_actions: -1 },
};

/** Resolve o plano efetivo da empresa (trial libera Professional). */
export async function getEffectivePlan(companyId: string): Promise<EffectivePlan> {
  const supabase = createClient();
  const { data: sub } = await supabase.from("subscriptions").select("plan_slug,status,trial_ends_at").eq("company_id", companyId).maybeSingle();

  const now = Date.now();
  const trialEndsAt = sub?.trial_ends_at ?? null;
  const trialActive = !!trialEndsAt && new Date(trialEndsAt).getTime() > now;

  let slug: PlanSlug = "free";
  if (sub?.status === "active") slug = (sub.plan_slug as PlanSlug) ?? "free";
  else if (sub?.status === "trialing" && trialActive) slug = "professional";

  const { data: plan } = await supabase.from("plans").select("limits").eq("slug", slug).maybeSingle();
  return { slug, status: sub?.status ?? "free", inTrial: trialActive, trialEndsAt, limits: (plan?.limits as PlanLimits) ?? FALLBACK[slug] };
}

function periodKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; }

export async function checkUsage(companyId: string, metric: "ai_actions", limit: number) {
  if (limit < 0) return { allowed: true, used: 0, limit: -1 };
  const supabase = createClient();
  const { data } = await supabase.from("usage_counters").select("value").eq("company_id", companyId).eq("metric", metric).eq("period", periodKey()).maybeSingle();
  const used = data?.value ?? 0;
  return { allowed: used < limit, used, limit };
}

export async function incrementUsage(companyId: string, metric: "ai_actions", by = 1) {
  const supabase = createClient();
  const period = periodKey();
  const { data } = await supabase.from("usage_counters").select("id,value").eq("company_id", companyId).eq("metric", metric).eq("period", period).maybeSingle();
  if (data) await supabase.from("usage_counters").update({ value: data.value + by, updated_at: new Date().toISOString() }).eq("id", data.id);
  else await supabase.from("usage_counters").insert({ company_id: companyId, metric, period, value: by });
}
