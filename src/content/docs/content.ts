export interface DocSection {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  code?: string;
  link?: { href: string; label: string };
}

const embedCode = `<script src="https://YOUR_DOMAIN.com/widget/quimbly.js" data-chatbot-id="YOUR_CHATBOT_ID"></script>`;

const CONTENT: Record<string, DocSection[]> = {
  "getting-started": [
    { paragraphs: ["Welcome to Quimbly. This guide walks you through account setup and your first chatbot."] },
    { heading: "Create an account", paragraphs: ["Sign up at quimbly.com/signup. After email verification, you'll land on the onboarding checklist."], list: ["Complete your profile", "Create your first chatbot", "Add knowledge", "Publish and embed"] },
    { heading: "Next steps", paragraphs: ["Continue to Creating Your First Chatbot for the full builder walkthrough."], link: { href: "/docs/creating-your-first-chatbot", label: "Creating Your First Chatbot →" } },
  ],
  "creating-your-first-chatbot": [
    { paragraphs: ["The Quimbly builder has five steps: Business basics, Knowledge, Appearance, Behavior, and Publish."] },
    { heading: "Step 1: Business basics", paragraphs: ["Enter your chatbot name, business name, website URL, description, and primary goal."], list: ["Support", "Sales", "Lead Capture", "FAQ", "Booking Help"] },
    { heading: "Step 5: Publish", paragraphs: ["Toggle your chatbot to Live and copy the embed script to your website."], code: embedCode },
  ],
  "adding-knowledge": [
    { paragraphs: ["Quimbly answers based on the knowledge you provide. Add FAQs, manual entries, and optionally your website URL."] },
    { heading: "Manual knowledge", paragraphs: ["Add plain-text entries for policies, services, hours, and anything customers ask about."] },
    { heading: "Website ingestion", paragraphs: ["Enter your website URL to queue content ingestion. Crawling runs when configured on your deployment."] },
  ],
  "embedding-the-widget": [
    { paragraphs: ["Copy the embed script from your chatbot's Publish step or Embed page."] },
    { heading: "Script tag", code: embedCode, paragraphs: ["Paste before the closing </body> tag on any HTML page."] },
    { heading: "Domain allowlisting", paragraphs: ["In chatbot settings, restrict which domains can load your widget for added security."] },
  ],
  wordpress: [
    { paragraphs: ["Add Quimbly to WordPress using the Custom HTML block or your theme's footer scripts."] },
    { code: embedCode, paragraphs: ["Paste the script in Appearance → Theme File Editor (footer.php) or use a header/footer plugin."] },
  ],
  shopify: [
    { paragraphs: ["In Shopify Admin, go to Online Store → Themes → Edit code → theme.liquid and paste the script before </body>."] },
    { code: embedCode, paragraphs: [] },
  ],
  webflow: [
    { paragraphs: ["Open Project Settings → Custom Code → Footer Code and paste your Quimbly embed script."] },
    { code: embedCode, paragraphs: [] },
  ],
  framer: [
    { paragraphs: ["In Framer, open Site Settings → General → Custom Code and add the script to the end of body."] },
    { code: embedCode, paragraphs: [] },
  ],
  "managing-leads": [
    { paragraphs: ["When lead capture is enabled, the widget collects name, email, phone, and message after fallback responses."] },
    { heading: "Export", paragraphs: ["Use Export CSV on the Leads dashboard page to download captured leads."] },
  ],
  conversations: [
    { paragraphs: ["All widget and preview conversations appear in Dashboard → Conversations. Filter by chatbot and open any thread."] },
  ],
  templates: [
    { paragraphs: ["Creator and Agency plans can build reusable bot templates with base prompts, FAQs, and default settings."] },
    { heading: "Visibility", list: ["Private — only you", "Shareable — link access", "Licensable — clients can subscribe"] },
  ],
  licensing: [
    { paragraphs: ["License templates to clients via invitation links. Clients get a customized bot without editing your core template."] },
    { heading: "Workflow", list: ["Create template", "Enable licensing", "Generate invitation", "Client accepts and customizes", "Track active licenses"] },
  ],
  billing: [
    { paragraphs: ["Manage your subscription from Dashboard → Billing or Settings. Plans: Starter, Pro, Creator, Agency."] },
    { heading: "Limits", list: ["Chatbots per plan", "Monthly messages", "Template and licensing access", "Client workspaces (Agency)"] },
  ],
  troubleshooting: [
    { paragraphs: ["Common issues and fixes for Quimbly chatbots."] },
    { heading: "Widget not appearing", list: ["Confirm chatbot status is Live", "Check script tag chatbot ID", "Verify domain allowlist", "Check browser console for errors"] },
    { heading: "Bot says it doesn't know", list: ["Add FAQ entries for that topic", "Expand manual knowledge", "Review unanswered questions in dashboard"] },
  ],
};

export function getDocContent(slug: string): DocSection[] {
  return CONTENT[slug] ?? [{ paragraphs: ["Documentation for this topic is being expanded. Contact support if you need help."] }];
}
