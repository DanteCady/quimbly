export interface Solution {
  slug: string;
  title: string;
  headline: string;
  description: string;
}

export const SOLUTIONS: Solution[] = [
  { slug: "contractors", title: "Contractors", headline: "AI chatbots for contractors", description: "Answer service area, pricing, and scheduling questions automatically." },
  { slug: "med-spas", title: "Med Spas", headline: "AI chatbots for med spas", description: "Handle treatment FAQs and capture consultation leads." },
  { slug: "law-firms", title: "Law Firms", headline: "AI chatbots for law firms", description: "Qualify leads and answer common intake questions." },
  { slug: "coaches", title: "Coaches", headline: "AI chatbots for coaches", description: "Guide prospects and book discovery calls." },
  { slug: "real-estate", title: "Real Estate", headline: "AI chatbots for real estate agents", description: "Answer listing questions and capture buyer leads." },
  { slug: "saas", title: "SaaS", headline: "AI chatbots for SaaS companies", description: "Support trials, onboarding, and product FAQs." },
];

export const SOLUTION_SLUGS = SOLUTIONS.map((s) => s.slug);

export function getSolution(slug: string): Solution | undefined {
  return SOLUTIONS.find((s) => s.slug === slug);
}
