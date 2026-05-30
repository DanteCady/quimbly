import Script from "next/script";
import { AnnouncementBar } from "@/components/marketing/announcement-bar";
import { FitSection } from "@/components/marketing/fit-section";
import { DemoCtaBand } from "@/components/marketing/demo-cta-band";
import { Hero } from "@/components/marketing/hero";
import { IndustriesSection, ModulesSection } from "@/components/marketing/modules-section";
import { LogoMarquee } from "@/components/marketing/logo-marquee";
import { PlatformSection } from "@/components/marketing/platform-section";
import { PricingSection } from "@/components/marketing/pricing-section";
import { ProblemSection } from "@/components/marketing/problem-section";
import { FaqSection } from "@/components/marketing/faq-section";
import { StorySection } from "@/components/marketing/story-section";
import { TestimonialsSection } from "@/components/marketing/testimonials-section";
import {
  createMetadata,
  jsonLdScript,
  organizationJsonLd,
  softwareApplicationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";

export const metadata = createMetadata({
  title: "Quimbly",
  description:
    "Website chatbot for small teams. Train on your FAQs, embed in minutes, capture leads—without enterprise contact center complexity.",
  path: "/",
});

export default function HomePage() {
  const structuredData = [organizationJsonLd(), websiteJsonLd(), softwareApplicationJsonLd()];

  return (
    <>
      <Script
        id="home-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(structuredData)}
      />
      <AnnouncementBar />
      <Hero />
      <LogoMarquee />
      <StorySection />
      <FitSection />
      <ProblemSection />
      <TestimonialsSection />
      <PlatformSection />
      <ModulesSection />
      <IndustriesSection />
      <section className="section-py-sm">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <DemoCtaBand />
        </div>
      </section>
      <PricingSection />
      <FaqSection />
      <section className="section-warm section-py-sm">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <DemoCtaBand />
        </div>
      </section>
    </>
  );
}
