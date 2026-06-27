import { requireCompany } from "@/lib/data/context";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { company } = await requireCompany();
  if (!company.stripe_customer_id) return Response.json({ error: "Sem assinatura ativa" }, { status: 400 });
  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
  const session = await stripe.billingPortal.sessions.create({ customer: company.stripe_customer_id as string, return_url: `${origin}/app/billing` });
  return Response.json({ url: session.url });
}
