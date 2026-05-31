import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createServiceClient } from "@/lib/supabase/admin";
import { logger } from "@/lib/logger";
import {
  resolveUserIdForSubscription,
  retrieveSubscriptionForSync,
} from "@/lib/stripe-subscription-sync";
import { getStripe, syncSubscriptionFromStripe } from "@/services/stripe";
import { cancelOtherCustomerSubscriptions } from "@/services/stripe-subscriptions";
import type { PlanId } from "@/types/database";
import { TelemetryEvents } from "@/lib/telemetry/events";
import { trackEventFireAndForget } from "@/lib/telemetry/track";

async function syncFromCheckoutSession(session: Stripe.Checkout.Session) {
  if (session.mode !== "subscription" || !session.subscription) return;

  const subscription = await retrieveSubscriptionForSync(
    session.subscription as string
  );

  await syncSubscriptionFromStripe(subscription, {
    userId: session.metadata?.userId,
    planId: session.metadata?.planId,
  });

  const customerId =
    typeof session.customer === "string" ? session.customer : session.customer?.id;
  const subscriptionId =
    typeof session.subscription === "string"
      ? session.subscription
      : session.subscription?.id;

  if (customerId && subscriptionId) {
    await cancelOtherCustomerSubscriptions(customerId, subscriptionId);
  }

  const userId = session.metadata?.userId;
  if (userId) {
    trackEventFireAndForget({
      name: TelemetryEvents.subscription_upgraded,
      userId,
      source: "api",
      properties: {
        plan_id: session.metadata?.planId ?? null,
        stripe_session_id: session.id,
      },
    });
  }
}

async function syncFromSubscriptionId(subscriptionId: string) {
  const subscription = await retrieveSubscriptionForSync(subscriptionId);
  await syncSubscriptionFromStripe(subscription);
}

async function syncFromInvoice(invoice: Stripe.Invoice) {
  const subscriptionRef = invoice.parent?.subscription_details?.subscription;
  const subscriptionId =
    typeof subscriptionRef === "string" ? subscriptionRef : subscriptionRef?.id;

  if (!subscriptionId) return;

  await syncFromSubscriptionId(subscriptionId);
}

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
      case "checkout.session.completed":
        await syncFromCheckoutSession(event.data.object as Stripe.Checkout.Session);
        break;

      case "customer.subscription.created":
      case "customer.subscription.updated":
        await syncSubscriptionFromStripe(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = await resolveUserIdForSubscription(subscription);

        if (userId) {
          const supabase = createServiceClient();
          await supabase
            .from("profiles")
            .update({ plan: "free" as PlanId })
            .eq("id", userId);
          await supabase
            .from("subscriptions")
            .update({ status: "canceled" })
            .eq("stripe_subscription_id", subscription.id);
        }
        break;
      }

      case "invoice.payment_failed":
        await syncFromInvoice(event.data.object as Stripe.Invoice);
        break;

      case "invoice.payment_succeeded":
        await syncFromInvoice(event.data.object as Stripe.Invoice);
        break;

      default:
        logger.info("Unhandled Stripe event", { type: event.type });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    logger.error("Stripe webhook handler failed", err, { type: event.type });
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}
