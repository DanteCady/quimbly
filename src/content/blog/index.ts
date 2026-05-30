export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "launch-ai-chatbot-minutes",
    title: "How to Launch an AI Chatbot in Minutes",
    excerpt: "A practical guide to training Quimbly on your business knowledge and going live today.",
    date: "2026-05-15",
    author: "Quimbly Team",
  },
  {
    slug: "reduce-support-tickets-with-ai",
    title: "Reduce Support Tickets with AI Chatbots",
    excerpt: "How businesses use Quimbly to answer repetitive questions and capture leads 24/7.",
    date: "2026-05-01",
    author: "Quimbly Team",
  },
  {
    slug: "license-chatbots-to-clients",
    title: "License Chatbots to Clients as a Creator",
    excerpt: "Turn your niche expertise into recurring revenue with bot templates.",
    date: "2026-04-20",
    author: "Quimbly Team",
  },
];

export const BLOG_SLUGS = BLOG_POSTS.map((p) => p.slug);

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
