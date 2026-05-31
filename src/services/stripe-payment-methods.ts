import type Stripe from "stripe";
import {
  formatCardBrand,
  type BillingPaymentMethodView,
  type BillingPaymentMethodsSnapshot,
} from "@/lib/billing-payment-methods";
import { getStripe } from "@/services/stripe";

const BACKUP_METADATA_KEY = "backup_payment_method_id";

export async function ensureStripeCustomer(
  userId: string,
  email: string,
  existingCustomerId?: string | null
): Promise<string> {
  if (existingCustomerId) return existingCustomerId;

  const customer = await getStripe().customers.create({
    email,
    metadata: { userId },
  });

  return customer.id;
}

export async function getBillingPaymentMethods(
  customerId: string
): Promise<BillingPaymentMethodsSnapshot> {
  const stripe = getStripe();
  const [customer, paymentMethods] = await Promise.all([
    stripe.customers.retrieve(customerId),
    stripe.paymentMethods.list({ customer: customerId, type: "card" }),
  ]);

  if (customer.deleted) {
    return { methods: [], defaultPaymentMethodId: null, backupPaymentMethodId: null };
  }

  const activeCustomer = customer as Stripe.Customer;
  const defaultPaymentMethodId = extractDefaultPaymentMethodId(activeCustomer);
  const backupPaymentMethodId =
    activeCustomer.metadata?.[BACKUP_METADATA_KEY]?.trim() || null;

  const methods: BillingPaymentMethodView[] = paymentMethods.data.map((pm) => {
    const card = pm.card!;
    let role: BillingPaymentMethodView["role"] = "other";
    if (pm.id === defaultPaymentMethodId) role = "default";
    else if (pm.id === backupPaymentMethodId) role = "backup";

    return {
      id: pm.id,
      brand: formatCardBrand(card.brand),
      last4: card.last4,
      expMonth: card.exp_month,
      expYear: card.exp_year,
      role,
    };
  });

  methods.sort((a, b) => roleRank(a.role) - roleRank(b.role));

  return { methods, defaultPaymentMethodId, backupPaymentMethodId };
}

function roleRank(role: BillingPaymentMethodView["role"]): number {
  if (role === "default") return 0;
  if (role === "backup") return 1;
  return 2;
}

function extractDefaultPaymentMethodId(customer: Stripe.Customer): string | null {
  const defaultPm = customer.invoice_settings?.default_payment_method;
  if (!defaultPm) return null;
  return typeof defaultPm === "string" ? defaultPm : defaultPm.id;
}

export async function createPaymentMethodSetupIntent(
  customerId: string
): Promise<{ clientSecret: string }> {
  const intent = await getStripe().setupIntents.create({
    customer: customerId,
    payment_method_types: ["card"],
    usage: "off_session",
  });

  if (!intent.client_secret) {
    throw new Error("Could not start card setup. Please try again.");
  }

  return { clientSecret: intent.client_secret };
}

export async function hasOnboardingPaymentMethod(
  customerId: string
): Promise<boolean> {
  const snapshot = await getBillingPaymentMethods(customerId);
  return Boolean(snapshot.defaultPaymentMethodId ?? snapshot.methods[0]?.id);
}

export async function setDefaultPaymentMethod(
  customerId: string,
  paymentMethodId: string
): Promise<void> {
  const stripe = getStripe();
  await assertPaymentMethodBelongsToCustomer(customerId, paymentMethodId);

  await stripe.customers.update(customerId, {
    invoice_settings: { default_payment_method: paymentMethodId },
  });

  const subscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: "active",
    limit: 10,
  });

  await Promise.all(
    subscriptions.data.map((subscription) =>
      stripe.subscriptions.update(subscription.id, {
        default_payment_method: paymentMethodId,
      })
    )
  );

  const customer = (await stripe.customers.retrieve(customerId)) as Stripe.Customer;
  const backupId = customer.metadata?.[BACKUP_METADATA_KEY];
  if (backupId === paymentMethodId) {
    await stripe.customers.update(customerId, {
      metadata: { [BACKUP_METADATA_KEY]: "" },
    });
  }
}

export async function setBackupPaymentMethod(
  customerId: string,
  paymentMethodId: string
): Promise<void> {
  const stripe = getStripe();
  await assertPaymentMethodBelongsToCustomer(customerId, paymentMethodId);

  const customer = (await stripe.customers.retrieve(customerId)) as Stripe.Customer;
  const defaultId = extractDefaultPaymentMethodId(customer);

  if (defaultId === paymentMethodId) {
    throw new Error("Choose a different card for backup — this one is already your default.");
  }

  await stripe.customers.update(customerId, {
    metadata: { [BACKUP_METADATA_KEY]: paymentMethodId },
  });
}

export async function removePaymentMethod(
  customerId: string,
  paymentMethodId: string
): Promise<void> {
  const stripe = getStripe();
  const snapshot = await getBillingPaymentMethods(customerId);

  if (snapshot.defaultPaymentMethodId === paymentMethodId) {
    throw new Error("Set another default card before removing this one.");
  }

  if (snapshot.backupPaymentMethodId === paymentMethodId) {
    await stripe.customers.update(customerId, {
      metadata: { [BACKUP_METADATA_KEY]: "" },
    });
  }

  await stripe.paymentMethods.detach(paymentMethodId);
}

async function assertPaymentMethodBelongsToCustomer(
  customerId: string,
  paymentMethodId: string
): Promise<void> {
  const pm = await getStripe().paymentMethods.retrieve(paymentMethodId);
  if (pm.customer !== customerId) {
    throw new Error("That payment method does not belong to this account.");
  }
}
