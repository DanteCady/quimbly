import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { checkoutSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";
import { createCheckoutSession } from "@/services/stripe";
import { parseBillingInterval } from "@/lib/billing-interval";
import type { PlanId } from "@/types/database";

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { data, error } = await parseJsonBody(request, checkoutSchema);
    if (error) return error;

    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", auth.user!.id)
      .single();

    const session = await createCheckoutSession(
      auth.user!.id,
      auth.user!.email ?? "",
      data.plan as PlanId,
      profile?.stripe_customer_id,
      undefined,
      parseBillingInterval(data.interval)
    );

    if (session.customerId && !profile?.stripe_customer_id) {
      await auth.supabase
        .from("profiles")
        .update({ stripe_customer_id: session.customerId })
        .eq("id", auth.user!.id);
    }

    return jsonOk({ url: session.url, sessionId: session.sessionId });
  } catch (err) {
    logger.error("Checkout session failed", err);
    const message =
      err instanceof Error ? err.message : "Failed to create checkout session";
    return jsonError(message, 500);
  }
}
