import { CtaSection } from "@/components/marketing/cta-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Pricing",
  description:
    "Simple, transparent pricing for Quimbly. Plans from $19/mo for startups to agency-ready licensing and white-label chatbots.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <>
      <section className="border-b border-border px-5 pb-8 pt-16 md:px-8 md:pt-24">
        <div className="mx-auto max-w-6xl">
          <h1 className="section-heading">Pricing</h1>
          <p className="body-lg mt-4 max-w-2xl">
            Choose the plan that fits your business. Upgrade anytime as you add chatbots,
            clients, or message volume.
          </p>
        </div>
      </section>
      <PricingSection showHeading={false} />
      <CtaSection />
    </>
  );
}
