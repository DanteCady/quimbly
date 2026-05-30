import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createServiceClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";
import { getStripe, syncSubscriptionFromStripe } from "@/services/stripe";
import type { PlanId } from "@/types/database";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    logger.error("Stripe webhook secret not configured");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    logger.error("Stripe webhook signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode === "subscription" && session.subscription) {
          const subscription = await getStripe().subscriptions.retrieve(
            session.subscription as string
          );
          await syncSubscriptionFromStripe({
            ...subscription,
            metadata: {
              userId: session.metadata?.userId ?? subscription.metadata.userId,
              planId: session.metadata?.planId ?? subscription.metadata.planId,
            },
          });
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await syncSubscriptionFromStripe(subscription);

        if (event.type === "customer.subscription.deleted") {
          const supabase = createServiceClient();
          const userId = subscription.metadata.userId;
          if (userId) {
            await supabase
              .from("profiles")
              .update({ plan: "starter" as PlanId })
              .eq("id", userId);
            await supabase
              .from("subscriptions")
              .update({ status: "canceled" })
              .eq("stripe_subscription_id", subscription.id);
          }
        }
        break;
      }
      default:
        logger.info("Unhandled Stripe event", { type: event.type });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    logger.error("Stripe webhook handler failed", err, { type: event.type });
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
