export type PaymentMethodRole = "default" | "backup" | "other";

export interface BillingPaymentMethodView {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  role: PaymentMethodRole;
}

export interface BillingPaymentMethodsSnapshot {
  methods: BillingPaymentMethodView[];
  defaultPaymentMethodId: string | null;
  backupPaymentMethodId: string | null;
}

export function formatCardBrand(brand: string): string {
  const normalized = brand.trim().toLowerCase();
  if (!normalized) return "Card";
  if (normalized === "amex") return "American Express";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function formatCardExpiry(expMonth: number, expYear: number): string {
  return `${String(expMonth).padStart(2, "0")}/${String(expYear).slice(-2)}`;
}
