import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyWelcome, notifyCancellation, notifyDunning } from "@/lib/notify-email";
import type Stripe from "stripe";

export const runtime = "nodejs";

async function emailForCustomer(supabase: any, customerId?: string | null): Promise<string | null> {
  if (!customerId) return null;
  try {
    const { data: c } = await supabase.from("companies").select("owner_id").eq("stripe_customer_id", customerId).maybeSingle();
    if (!c?.owner_id) return null;
    const { data: u } = await supabase.auth.admin.getUserById(c.owner_id);
    return u?.user?.email ?? null;
  } catch { return null; }
}

const STATUS_MAP: Record<string, string> = {
  trialing: "trialing", active: "active", past_due: "past_due", canceled: "canceled",
  incomplete: "incomplete", incomplete_expired: "incomplete_expired", unpaid: "unpaid", paused: "paused",
};

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;
  try {
    if (!secret || !sig) return new Response("Assinatura ausente", { status: 400 }); // A08: exige assinatura
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch (err: any) {
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  const supabase = createAdminClient();

  async function planFromPrice(priceId?: string | null) {
    if (!priceId) return null;
    const { data } = await supabase.from("plans").select("id,slug").or(`stripe_price_id_monthly.eq.${priceId},stripe_price_id_yearly.eq.${priceId}`).maybeSingle();
    return data ?? null;
  }

  async function syncSubscription(sub: Stripe.Subscription) {
    const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
    let companyId = sub.metadata?.company_id;
    if (!companyId) {
      const { data } = await supabase.from("companies").select("id").eq("stripe_customer_id", customerId).maybeSingle();
      companyId = data?.id;
    }
    if (!companyId) return;

    const priceId = sub.items.data[0]?.price.id;
    const interval = sub.items.data[0]?.price.recurring?.interval ?? "month";
    const plan = await planFromPrice(priceId);
    const status = STATUS_MAP[sub.status] ?? "active";

    await supabase.from("subscriptions").upsert({
      company_id: companyId, plan_id: plan?.id ?? null, plan_slug: plan?.slug ?? "free",
      stripe_customer_id: customerId, stripe_subscription_id: sub.id, status, interval,
      current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
      current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
      cancel_at_period_end: sub.cancel_at_period_end,
      canceled_at: sub.canceled_at ? new Date(sub.canceled_at * 1000).toISOString() : null,
    }, { onConflict: "stripe_subscription_id" });

    const effective = status === "active" || status === "trialing" ? (plan?.slug ?? "free") : "free";
    await supabase.from("companies").update({ plan: effective }).eq("id", companyId);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object as Stripe.Checkout.Session;
        if (s.subscription) {
          const sub = await stripe.subscriptions.retrieve(s.subscription as string);
          if (!sub.metadata?.company_id && s.metadata?.company_id) {
            await stripe.subscriptions.update(sub.id, { metadata: { company_id: s.metadata.company_id, plan_slug: s.metadata.plan_slug ?? "" } });
            sub.metadata = { company_id: s.metadata.company_id };
          }
          await syncSubscription(sub);
          const to = await emailForCustomer(supabase, sub.customer as string); if (to) void notifyWelcome(to);
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await syncSubscription(sub);
        const to = await emailForCustomer(supabase, typeof sub.customer === "string" ? sub.customer : sub.customer?.id); if (to) void notifyCancellation(to);
        break;
      }
      case "invoice.payment_failed": {
        const inv = event.data.object as Stripe.Invoice;
        const to = await emailForCustomer(supabase, typeof inv.customer === "string" ? inv.customer : inv.customer?.id); if (to) void notifyDunning(to);
        break;
      }
      case "invoice.paid": {
        const inv = event.data.object as Stripe.Invoice;
        const customerId = typeof inv.customer === "string" ? inv.customer : inv.customer?.id;
        const { data: comp } = await supabase.from("companies").select("id").eq("stripe_customer_id", customerId).maybeSingle();
        await supabase.from("payments").insert({
          company_id: comp?.id ?? null, stripe_invoice_id: inv.id, amount: (inv.amount_paid ?? 0) / 100,
          currency: (inv.currency ?? "brl").toUpperCase(), status: "paid", invoice_url: inv.hosted_invoice_url ?? null,
        });
        break;
      }
      case "charge.refunded": {
        const ch = event.data.object as Stripe.Charge;
        await supabase.from("payments").update({ is_refunded: true, refunded_at: new Date().toISOString(), status: "refunded" }).eq("stripe_invoice_id", ch.invoice as string);
        break;
      }
    }
  } catch (err: any) {
    console.error("[stripe webhook]", err.message);
    return new Response(`Handler error: ${err.message}`, { status: 500 });
  }
  return Response.json({ received: true });
}
