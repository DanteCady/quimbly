import { jsonError, jsonOk, requireAuth } from "@/lib/api-utils";
import { logger } from "@/lib/logger";
import { createBillingPortalSession } from "@/services/stripe";

export async function POST() {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("stripe_customer_id")
      .eq("id", auth.user!.id)
      .single();

    if (!profile?.stripe_customer_id) {
      return jsonError("No billing account found. Subscribe to a plan first.", 400);
    }

    const url = await createBillingPortalSession(profile.stripe_customer_id);

    if (!url) {
      return jsonError("Failed to create billing portal session", 500);
    }

    return jsonOk({ url });
  } catch (err) {
    logger.error("Billing portal failed", err);
    return jsonError("Failed to open billing portal", 500);
  }
}
