export type ResourceCategory =
  | "getting-started"
  | "builder"
  | "embed"
  | "growth"
  | "templates"
  | "account";

export interface ResourceGuide {
  id: string;
  category: ResourceCategory;
  title: string;
  summary: string;
  steps: string[];
  href?: string;
  hrefLabel?: string;
  planNote?: string;
}

export const RESOURCE_CATEGORIES: {
  id: ResourceCategory;
  label: string;
  description: string;
}[] = [
  {
    id: "getting-started",
    label: "Getting started",
    description: "Launch your first chatbot quickly.",
  },
  {
    id: "builder",
    label: "Builder",
    description: "Configure knowledge, appearance, and behavior.",
  },
  {
    id: "embed",
    label: "Embed & go live",
    description: "Put the widget on your site and publish safely.",
  },
  {
    id: "growth",
    label: "Growth features",
    description: "Leads, tracking, and proactive engagement.",
  },
  {
    id: "templates",
    label: "Templates",
    description: "Reuse blueprints across clients and niches.",
  },
  {
    id: "account",
    label: "Account & billing",
    description: "Plans, limits, and workspace settings.",
  },
];

export const RESOURCE_GUIDES: ResourceGuide[] = [
  {
    id: "create-first-bot",
    category: "getting-started",
    title: "Create your first chatbot",
    summary:
      "Pick the path that fits you — template, AI website scan, or manual builder.",
    steps: [
      "Go to Chatbots → New chatbot.",
      "From template (Creator+): deploy a blueprint with starter knowledge already filled in.",
      "AI setup (Pro+): paste your website URL to import business details and FAQs.",
      "Manual setup: walk through all five builder steps yourself.",
      "Finish on the Publish step before expecting the widget on external sites.",
    ],
    href: "/dashboard/chatbots/new",
    hrefLabel: "Create a chatbot",
  },
  {
    id: "five-step-builder",
    category: "builder",
    title: "Understand the 5-step builder",
    summary:
      "Basics → Knowledge → Appearance → Behavior → Publish keeps setup predictable.",
    steps: [
      "Basics: business name, goal, and website URL.",
      "Knowledge: FAQs and content your bot answers from — drag to reorder.",
      "Appearance: welcome copy for everyone; bubble and form styling on Pro+.",
      "Behavior: tone, fallback message, active hours, and lead capture toggles.",
      "Publish: review, go live, and copy your embed script.",
    ],
    href: "/dashboard/chatbots",
    hrefLabel: "Open chatbots",
  },
  {
    id: "knowledge-best-practices",
    category: "builder",
    title: "Train on strong knowledge",
    summary:
      "Bots answer from what you give them — clear, specific content beats vague pages.",
    steps: [
      "Add one topic per knowledge item with a short title and direct answer.",
      "Cover pricing, hours, shipping, and top support questions explicitly.",
      "Use AI website import on Pro+ to seed knowledge and store full site content for chat.",
      "Enable Live website sync on Pro+ to re-crawl your site in chat when content goes stale.",
      "Re-import from your website URL after major site updates.",
      "Review Unanswered Questions weekly and turn gaps into new knowledge items.",
    ],
    href: "/dashboard/unanswered",
    hrefLabel: "Review unanswered",
  },
  {
    id: "embed-widget",
    category: "embed",
    title: "Embed the widget on your site",
    summary:
      "One script tag loads the chat bubble wherever your allowlist permits.",
    steps: [
      "Publish the chatbot from the builder Publish step or chatbot menu.",
      "Open Embed from the chatbot overview or builder.",
      "Copy the script tag and paste it before </body> on your site.",
      "Add allowed domains in the builder if you restrict where the widget loads.",
      "Hard-refresh your site after changing widget settings or quimbly.js.",
    ],
    href: "/dashboard/chatbots",
    hrefLabel: "Manage chatbots",
  },
  {
    id: "publish-gating",
    category: "embed",
    title: "Why the widget might not show",
    summary:
      "Draft bots and domain mismatches are the most common blockers.",
    steps: [
      "Confirm status is Live — draft chatbots do not render on external sites.",
      "Check the browser console for Quimbly errors after publishing.",
      "Verify your site domain is on the chatbot allowlist when configured.",
      "If testing locally, embed from your Quimbly app URL and load the site on another port.",
    ],
  },
  {
    id: "lead-capture",
    category: "growth",
    title: "Capture leads with forms",
    summary:
      "Pre-chat and in-chat fallback turn conversations into contacts.",
    steps: [
      "Upgrade to Pro or higher for lead capture features.",
      "In Appearance → Lead capture, turn on Pre-chat form or In-chat fallback.",
      "Configure each feature on its own growth subpage in the builder.",
      "View and manage leads from the Leads tab — edit, export, or delete entries.",
    ],
    href: "/dashboard/leads",
    hrefLabel: "Open leads",
    planNote: "Pro+",
  },
  {
    id: "visitor-tracking",
    category: "growth",
    title: "Digital user tracking",
    summary:
      "Pass visitor context and events to your analytics stack.",
    steps: [
      "Enable Digital user tracking under Appearance on Pro+ plans.",
      "Configure identity attributes for logged-in users via data-user-* script attrs.",
      "Optional proactive chat invite prompts visitors after time on page.",
      "Events can forward to dataLayer when enabled in tracking settings.",
    ],
    planNote: "Pro+",
  },
  {
    id: "active-hours",
    category: "growth",
    title: "Set active hours",
    summary:
      "Show an offline message outside business hours while keeping the widget visible.",
    steps: [
      "Open Behavior in the builder and enable Active hours.",
      "Choose timezone, days, and start/end times.",
      "Customize the outside-hours message visitors see in the widget.",
      "Chat and lead submissions respect active hours when enabled.",
    ],
  },
  {
    id: "templates-workflow",
    category: "templates",
    title: "Build and deploy templates",
    summary:
      "Save a proven setup once, spin up new chatbots in one click.",
    steps: [
      "Creator+ plans can create templates from Templates → New template.",
      "Define defaults, starter knowledge, and optional lead capture in the template editor.",
      "Publish the template when ready, then create chatbots from Templates or New chatbot → From template.",
      "Use Use as template on any existing chatbot menu to clone its setup into a blueprint.",
    ],
    href: "/dashboard/templates",
    hrefLabel: "Open templates",
    planNote: "Creator+",
  },
  {
    id: "plans-limits",
    category: "account",
    title: "Plans, limits, and upgrades",
    summary:
      "Each tier unlocks more messages, growth features, and chatbot capacity.",
    steps: [
      "Free and Starter include one website chatbot with core builder access.",
      "Pro adds lead capture, conversation history, tracking, and widget styling.",
      "Creator adds templates, licensing, and multiple chatbots for niches.",
      "Agency adds client workspaces and higher limits for multi-client work.",
      "Upgrade anytime from Billing — usage limits apply per billing period.",
    ],
    href: "/dashboard/billing",
    hrefLabel: "View billing",
  },
];

export function guidesForCategory(category: ResourceCategory | "all") {
  if (category === "all") return RESOURCE_GUIDES;
  return RESOURCE_GUIDES.filter((guide) => guide.category === category);
}
