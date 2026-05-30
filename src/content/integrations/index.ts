export interface Integration {
  slug: string;
  title: string;
  description: string;
}

export const INTEGRATIONS: Integration[] = [
  { slug: "wordpress", title: "WordPress", description: "Add Quimbly to any WordPress site with a simple script tag or plugin snippet." },
  { slug: "shopify", title: "Shopify", description: "Embed Quimbly in your Shopify theme for product and support questions." },
  { slug: "webflow", title: "Webflow", description: "Drop the Quimbly script into Webflow custom code settings." },
  { slug: "framer", title: "Framer", description: "Add Quimbly to Framer sites via the embed component or site settings." },
  { slug: "squarespace", title: "Squarespace", description: "Install Quimbly on Squarespace using the code injection feature." },
];

export const INTEGRATION_SLUGS = INTEGRATIONS.map((i) => i.slug);

export function getIntegration(slug: string): Integration | undefined {
  return INTEGRATIONS.find((i) => i.slug === slug);
}
