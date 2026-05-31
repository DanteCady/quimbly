import { CtaSection } from "@/components/marketing/cta-section";
import { PricingComparisonTable } from "@/components/marketing/pricing-comparison-table";
import { PricingSection } from "@/components/marketing/pricing-section";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Pricing",
  description:
    "Simple, transparent pricing for Quimbly. Start free, then upgrade from $19/mo for more volume, lead capture, and client-ready features.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <>
      <section className="border-b border-border px-5 pb-8 pt-16 md:px-8 md:pt-24">
        <div className="mx-auto max-w-6xl">
          <h1 className="section-heading">Pricing</h1>
          <p className="body-lg mt-4 max-w-2xl">
            One chatbot is enough for most businesses. Start free, go live on Starter, and
            upgrade to Pro for leads—or choose Creator and Agency when you&apos;re shipping
            bots for clients.
          </p>
        </div>
      </section>
      <PricingSection showHeading={false} compareHref={null} />
      <PricingComparisonTable />
      <CtaSection />
    </>
  );
}
