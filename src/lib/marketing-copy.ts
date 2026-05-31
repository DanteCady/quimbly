/** DOSS-style editorial landing copy for Quimbly */

export const heroCopy = {
  eyebrow: "Website chatbot for small teams—not contact centers",
  headline: "Answer FAQs on your site",
  headlineAccent: "in minutes, not months.",
  subhead:
    "Train a bot on your FAQs and business knowledge, embed with one script tag, and capture leads—without Intercom-scale complexity or enterprise rollout timelines.",
  primaryCta: "Start free",
  secondaryCta: "See it live",
} as const;

export const heroTrustPills = [
  "5-min setup",
  "No code required",
  "Start free",
] as const;

export const heroStats = [
  { value: "<5 min", label: "avg. time to go live" },
  { value: "1 line", label: "of code to embed" },
  { value: "24/7", label: "answers from your knowledge" },
] as const;

type HeroChatMsg = { role: "bot" | "user"; text: string };

export const heroTabs = [
  {
    id: "train",
    label: "Train",
    headline: "Your website, FAQs, and docs—unified.",
    body: "Point Quimbly at what you already wrote. No crawling black boxes. Your bot answers from your actual business knowledge.",
    chat: [
      { role: "bot", text: "Hi! How can I help you today?" },
      { role: "user", text: "What are your business hours?" },
      { role: "bot", text: "We're open Mon–Fri, 9am–6pm. Want to leave your email for a callback?" },
    ] satisfies HeroChatMsg[],
  },
  {
    id: "embed",
    label: "Embed",
    headline: "One script tag. Any platform.",
    body: "WordPress, Shopify, Webflow, or custom HTML. Go live in minutes—not a quarter-long integration project.",
    chat: [
      { role: "bot", text: "Hey! What can I help you with?" },
      { role: "user", text: "Do you serve the Austin area?" },
      { role: "bot", text: "Yes—we cover Austin and surrounding areas. Want to book a consult?" },
    ] satisfies HeroChatMsg[],
  },
  {
    id: "capture",
    label: "Capture leads",
    headline: "Turn questions into contacts.",
    body: "When the bot can't help, it collects name, email, and context—so you follow up on intent, not silence.",
    chat: [
      { role: "user", text: "Can someone call me tomorrow?" },
      { role: "bot", text: "Absolutely. What's the best email to reach you?" },
      { role: "user", text: "alex@example.com" },
    ] satisfies HeroChatMsg[],
  },
  {
    id: "license",
    label: "License",
    headline: "Create once. Deploy everywhere.",
    body: "Agencies package niche bots as templates, license them to clients, and keep core logic separate from local branding.",
    chat: [
      { role: "bot", text: "Welcome to Fresh Spa! Ask about treatments or booking." },
      { role: "user", text: "What's included in the HydraFacial?" },
      { role: "bot", text: "Cleanse, extract, hydrate—45 min. I can send pricing to your inbox." },
    ] satisfies HeroChatMsg[],
  },
] as const;

export const storySectionCopy = {
  eyebrow: "Your story",
  headline: "Every missed question is a",
  headlineAccent: "missed opportunity.",
  intro:
    "You don't need a call center for this. Follow one website visitor from late-night curiosity to a lead in your inbox—a job Quimbly is built for.",
} as const;

export const fitCopy = {
  headline: "Built for website answers and leads—",
  headlineAccent: "not enterprise contact centers.",
  subhead:
    "Quimbly sits between dumb script widgets and platforms like Intercom or Genesys. If your job is FAQ coverage and lead capture on your site, you're in the right place.",
  forYou: {
    label: "Quimbly is for you if…",
    items: [
      "You run a small business and answer the same questions in email or DMs",
      "You want a chatbot live on your website today—not after a quarter-long rollout",
      "Your budget is self-serve (free to $199/mo), not a six-figure annual contract",
      "You're an agency packaging niche FAQ bots for clients with templates and licensing",
      "You need honest answers from your knowledge—not AI that guesses about pricing or policy",
    ],
  },
  notForYou: {
    label: "You probably need something else if…",
    items: [
      "You run a phone-based contact center with agent queues and routing",
      "You need one inbox for email, chat, social, and SMS across every channel",
      "You're building custom voice or IVR flows on AWS Lex or similar developer tools",
      "You need deep CRM ticketing, SLAs, and enterprise procurement workflows",
    ],
    note:
      "Tools like Intercom, Genesys, and AWS Lex are excellent—for different problems. Quimbly focuses on one thing: grounded website chat that captures leads.",
  },
} as const;

export const problemCopy = {
  headline: "Enterprise bloat and dumb scripts leave a gap.",
  subhead:
    "Contact-center platforms take weeks and a team to configure. Generic widgets can't answer from your actual business knowledge. Quimbly is the middle path.",
  pillars: [
    {
      title: "One job, done well",
      body: "Website FAQ coverage, grounded replies, and lead capture—not voice routing, agent desktops, or omnichannel inboxes you'll never use.",
    },
    {
      title: "Live today, not next quarter",
      body: "Five-step builder, one embed script, update FAQs the same day a customer asks something new. No implementation partner required.",
    },
    {
      title: "Your knowledge, not hallucinations",
      body: "Answers come from what you wrote—FAQs, docs, manual entries. When the bot is unsure, it says so and collects contact info instead of making things up.",
    },
  ],
} as const;

export const testimonialsSectionCopy = {
  eyebrow: "Customer outcomes",
  headline: "Fewer repeat emails, more leads—",
  headlineAccent: "without a contact center.",
} as const;

export const testimonials = [
  {
    quote:
      "We stopped answering the same five questions in email. The bot handles hours, pricing, and service area—and we actually see the leads.",
    name: "Jordan Ellis",
    role: "Owner, Northline HVAC",
    stats: [
      { value: "40%", label: "fewer repeat support emails" },
      { value: "3 days", label: "to go live" },
      { value: "24/7", label: "coverage without headcount" },
    ],
  },
  {
    quote:
      "I build med spa bots for clients every month. Templates plus licensing means I'm not rebuilding the same FAQ stack from scratch.",
    name: "Priya Shah",
    role: "Agency founder",
    stats: [
      { value: "6", label: "active client bots" },
      { value: "10 min", label: "avg. client onboarding" },
      { value: "2×", label: "faster template rollout" },
    ],
  },
] as const;

export const platformSectionCopy = {
  headline: "Everything you need for a website chatbot—",
  headlineAccent: "nothing you don't.",
  intro: "Builder, widget, analytics, and agency templates. No agent desktop, no phone routing, no six-month implementation.",
} as const;

export const platformProducts = [
  {
    id: "builder",
    name: "Builder",
    tagline: "Configure your chatbot",
    description:
      "Five-step guided setup: business basics, knowledge, appearance, behavior, and publish. Preview with OpenAI before you go live.",
  },
  {
    id: "widget",
    name: "Widget",
    tagline: "Embed on any site",
    description:
      "Lightweight script tag, domain allowlists, and brand controls. Works on any stack without React or heavy SDKs.",
  },
  {
    id: "studio",
    name: "Studio",
    tagline: "Analyze what matters",
    description:
      "Conversation history, fallback rate, top unanswered questions, and lead capture—built in, not bolted on.",
  },
  {
    id: "templates",
    name: "Templates",
    tagline: "License at scale",
    description:
      "Reusable niche bots, client workspaces, and invitation flows for agencies shipping chatbots to many businesses.",
  },
] as const;

export const flowSteps = [
  { num: "01", title: "Knowledge", desc: "Website URL, FAQs, and manual entries" },
  { num: "02", title: "Configuration", desc: "Tone, branding, lead capture, escalation" },
  { num: "03", title: "Deployment", desc: "Embed, go live, measure, improve" },
] as const;

export const modulesSectionCopy = {
  eyebrow: "Everything included",
  headline: "Focused features for",
  headlineAccent: "website FAQ bots.",
  intro:
    "No omnichannel inbox, no voice IVR, no enterprise upsells—just what you need to train, embed, capture leads, and license to clients.",
} as const;

export const logoMarqueeCopy = {
  label: "Built for owners and agencies—not enterprise IT rollouts",
} as const;

export const logoBrands = [
  "Northline",
  "Brightpath",
  "Studio 42",
  "Clearview",
  "Meridian Co",
  "Atlas Legal",
  "Fresh Spa",
  "BuildRight",
] as const;

export const ctaBand = {
  headline: "Your next customer is browsing your site right now.",
  sub: "Answer their FAQ in seconds—or capture the lead when you can't. No contact center required.",
  primary: "Start free",
  secondary: "Book a demo",
} as const;

export const faqs = [
  {
    q: "Is Quimbly a replacement for Intercom or Genesys?",
    a: "No—and we won't pretend otherwise. Intercom is a full customer messaging platform with inboxes, campaigns, and agent workflows. Genesys is built for contact centers with voice and routing. Quimbly does one thing: a knowledge-grounded chat widget on your website that captures leads. If that's your job, we're faster and cheaper. If you need omnichannel support ops, use the right tool for that.",
  },
  {
    q: "Will it make up answers about my business?",
    a: "No—that's the point. Quimbly grounds replies in your FAQs and knowledge. When it's unsure, it uses your fallback message and can capture a lead instead of inventing pricing or policy.",
  },
  {
    q: "How fast can I actually go live?",
    a: "Most people ship a first bot in under ten minutes: add knowledge, customize, copy the embed script, paste before </body>. Done.",
  },
  {
    q: "Does it work on my website platform?",
    a: "If you can paste a script tag, yes—WordPress, Shopify, Webflow, Framer, Squarespace, or custom HTML.",
  },
  {
    q: "Do I need more than one chatbot?",
    a: "Usually not. Free, Starter, and Pro each include one chatbot for your website—upgrade for message volume, lead capture, and conversation history. Creator and Agency add multiple bots when you're selling templates or managing client accounts.",
  },
  {
    q: "What is the visual template builder?",
    a: "Creator and Agency plans include a drag-and-drop template builder. Arrange welcome, knowledge, lead capture, and publish steps once, then reuse that flow across client deployments.",
  },
  {
    q: "Can agencies resell bots to clients?",
    a: "Creator and Agency plans include templates, licensing, and client workspaces so you can package and license niche bots without rebuilding every FAQ stack from scratch.",
  },
] as const;

/** Scroll narrative — one website visitor's journey from question to lead */
export const storyJourney = [
  {
    id: "arrive",
    chapter: "01",
    label: "The visit",
    title: "Someone lands on your site at 10:47pm.",
    body: "They're not calling a support line—they're on your pricing page with a simple question. Service area, hours, or whether you do same-week installs. The decision is happening right now.",
    chat: [
      { role: "system" as const, text: "Visitor opened /pricing" },
    ],
  },
  {
    id: "silence",
    chapter: "02",
    label: "The stall",
    title: "No answer on the page. Nobody's online to chat.",
    body: "They scroll the FAQ. Maybe open a contact form they'll abandon. They don't need a call center—they need a straight answer. Most small businesses lose them here.",
    chat: [
      { role: "user" as const, text: "Do you service the north side?" },
      { role: "system" as const, text: "No widget · no reply" },
    ],
  },
  {
    id: "answer",
    chapter: "03",
    label: "The answer",
    title: "Quimbly replies from your FAQs—not a generic script.",
    body: "Trained on what you actually wrote, your bot handles repeat questions instantly. Same tone, same facts, every hour of every day. No engineer required.",
    chat: [
      { role: "user" as const, text: "Do you service the north side?" },
      { role: "bot" as const, text: "Yes—we cover all of North County. Want a quote for your address?" },
    ],
  },
  {
    id: "convert",
    chapter: "04",
    label: "The win",
    title: "When it's complex, you capture the lead—not the ticket.",
    body: "Quimbly isn't an agent inbox. When the question needs a human, it collects name, email, and context so Monday starts with intent—not another empty contact form.",
    chat: [
      { role: "user" as const, text: "Can someone call me tomorrow?" },
      { role: "bot" as const, text: "Absolutely. What's the best email to reach you?" },
      { role: "user" as const, text: "alex@example.com" },
      { role: "system" as const, text: "Lead saved · ready for follow-up" },
    ],
  },
] as const;
