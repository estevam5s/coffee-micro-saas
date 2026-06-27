import "server-only";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";

export async function getSessionUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/** Usuário + profile; redireciona para /login se não autenticado. */
export async function requireUser() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return { user, profile, supabase };
}

export async function requireAdmin() {
  const ctx = await requireUser();
  if (!ctx.profile || !["admin", "superadmin"].includes(ctx.profile.role)) redirect("/app");
  return ctx;
}

export type CompanyLite = {
  id: string; name: string; slug: string; plan: string; logo_url: string | null;
  trial_ends_at: string | null; owner_id: string; stripe_customer_id: string | null;
};
export type UnitLite = { id: string; name: string; slug: string; company_id: string };

/**
 * Resolve a empresa (tenant) e unidade ativas do usuário. Redireciona para
 * /onboarding se ainda não tem empresa. A unidade ativa vem do cookie `unit`.
 */
export async function requireCompany() {
  const { user, profile, supabase } = await requireUser();

  const { data: memberships } = await supabase
    .from("memberships")
    .select("company_id, unit_id, role, companies(id,name,slug,plan,logo_url,trial_ends_at,owner_id,stripe_customer_id)")
    .eq("user_id", user.id);

  if (!memberships || memberships.length === 0) redirect("/onboarding");

  const companies = memberships
    .map((m: any) => m.companies)
    .filter(Boolean) as CompanyLite[];

  const cookieStore = cookies();
  const wantedCompany = cookieStore.get("company")?.value;
  const company = companies.find((c) => c.id === wantedCompany) ?? companies[0];
  const membership = memberships.find((m: any) => m.company_id === company.id)!;

  const { data: units } = await supabase
    .from("units").select("id,name,slug,company_id").eq("company_id", company.id).order("created_at");
  const unitList = (units as UnitLite[]) ?? [];
  const wantedUnit = cookieStore.get("unit")?.value;
  const unit = unitList.find((u) => u.id === wantedUnit) ?? unitList[0];

  return { user, profile, supabase, company, companies, unit, units: unitList, role: (membership as any).role as string };
}
