import { requireCompany } from "@/lib/data/context";
import { getEffectivePlan, checkUsage } from "@/lib/billing/limits";
import { BillingClient } from "@/components/app/billing-client";

export const metadata = { title: "Plano & Faturamento" };

export default async function BillingPage() {
  const { company, supabase } = await requireCompany();
  const [{ data: plans }, plan] = await Promise.all([
    supabase.from("plans").select("*").eq("is_active", true).order("sort_order"),
    getEffectivePlan(company.id),
  ]);
  const aiUsage = await checkUsage(company.id, "ai_actions", plan.limits.ai_actions);
  return <BillingClient plans={plans ?? []} current={plan} aiUsage={aiUsage} />;
}
