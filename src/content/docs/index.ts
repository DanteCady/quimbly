export interface DocPage {
  slug: string;
  title: string;
  description: string;
  section: string;
}

export const DOCS: DocPage[] = [
  { slug: "getting-started", title: "Getting Started", description: "Set up your Quimbly account and launch your first chatbot.", section: "Basics" },
  { slug: "creating-your-first-chatbot", title: "Creating Your First Chatbot", description: "Walk through the 5-step chatbot builder.", section: "Basics" },
  { slug: "adding-knowledge", title: "Adding Knowledge", description: "Add FAQs, manual knowledge, and website content.", section: "Knowledge" },
  { slug: "embedding-the-widget", title: "Embedding the Widget", description: "Add Quimbly to any website with a script tag.", section: "Deploy" },
  { slug: "wordpress", title: "WordPress Integration", description: "Embed Quimbly on WordPress sites.", section: "Integrations" },
  { slug: "shopify", title: "Shopify Integration", description: "Add Quimbly to your Shopify store.", section: "Integrations" },
  { slug: "webflow", title: "Webflow Integration", description: "Embed Quimbly on Webflow sites.", section: "Integrations" },
  { slug: "framer", title: "Framer Integration", description: "Add Quimbly to Framer projects.", section: "Integrations" },
  { slug: "managing-leads", title: "Managing Leads", description: "View, export, and follow up on captured leads.", section: "Growth" },
  { slug: "conversations", title: "Conversations", description: "Review chat history and visitor interactions.", section: "Growth" },
  { slug: "templates", title: "Bot Templates", description: "Create reusable chatbot templates for your niche.", section: "Creator" },
  { slug: "licensing", title: "Template Licensing", description: "License templates to clients and agencies.", section: "Creator" },
  { slug: "billing", title: "Billing & Plans", description: "Manage subscriptions and plan limits.", section: "Account" },
  { slug: "troubleshooting", title: "Troubleshooting", description: "Common issues and how to resolve them.", section: "Support" },
];

export const DOC_SLUGS = DOCS.map((d) => d.slug);

export function getDoc(slug: string): DocPage | undefined {
  return DOCS.find((d) => d.slug === slug);
}

export const DOC_SECTIONS = [...new Set(DOCS.map((d) => d.section))];
