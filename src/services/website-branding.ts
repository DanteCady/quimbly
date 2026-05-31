import OpenAI from "openai";
import { assertSafePublicUrl, normalizeWebsiteUrl } from "@/lib/url-safety";
import { logger } from "@/lib/logger";
import {
  DEFAULT_WIDGET_MESSAGES_BACKGROUND,
  DEFAULT_WIDGET_PANEL_BACKGROUND,
} from "@/lib/widget-theme";
import { fetchPageHtml } from "@/services/website-scraper";

const HEX6 = /^#[0-9A-Fa-f]{6}$/;

export interface WebsiteBrandingSignals {
  pageUrl: string;
  pageTitle: string;
  themeColor: string | null;
  cssVariables: Record<string, string>;
  hexColors: string[];
  logoCandidates: string[];
  styleSnippet: string;
}

export interface InferredWidgetBranding {
  primary_color: string;
  avatar_text: string;
  widget_user_bubble_color: string | null;
  widget_panel_background: string;
  widget_messages_background: string;
  logoUrl: string | null;
}

function getClient(): OpenAI {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI is not configured");
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function extractTitle(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match?.[1]) return "";
  return decodeBasicEntities(match[1].replace(/<[^>]+>/g, "").trim());
}

export function normalizeHexColor(value: string): string | null {
  const trimmed = value.trim();
  if (HEX6.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9A-Fa-f]{3}$/.test(trimmed)) {
    const hex = trimmed.slice(1);
    return `#${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`.toLowerCase();
  }
  const rgb = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i
  );
  if (!rgb) return null;
  const parts = [rgb[1], rgb[2], rgb[3]].map((part) => {
    const n = Math.min(255, Math.max(0, parseInt(part, 10)));
    return n.toString(16).padStart(2, "0");
  });
  return `#${parts.join("")}`;
}

function extractThemeColor(html: string): string | null {
  const patterns = [
    /<meta[^>]+name=["']theme-color["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']theme-color["']/i,
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) {
      const color = normalizeHexColor(match[1]);
      if (color) return color;
    }
  }
  return null;
}

function extractCssVariables(html: string): Record<string, string> {
  const variables: Record<string, string> = {};
  const styleBlocks = html.match(/<style[^>]*>([\s\S]*?)<\/style>/gi) ?? [];
  for (const block of styleBlocks) {
    const inner = block.replace(/<\/?style[^>]*>/gi, "");
    const matches = inner.matchAll(/(--[\w-]+)\s*:\s*([^;}{]+)/g);
    for (const match of matches) {
      const name = match[1].toLowerCase();
      const value = match[2].trim();
      if (/color|brand|primary|accent|theme/i.test(name)) {
        variables[name] = value;
      }
    }
  }
  return variables;
}

function extractHexColors(html: string, limit = 24): string[] {
  const found = new Set<string>();
  const patterns = [
    /#[0-9A-Fa-f]{6}\b/g,
    /#[0-9A-Fa-f]{3}\b/g,
    /rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)/gi,
  ];
  for (const pattern of patterns) {
    for (const match of html.match(pattern) ?? []) {
      const normalized = normalizeHexColor(match);
      if (normalized) found.add(normalized);
      if (found.size >= limit) break;
    }
  }
  return [...found];
}

function resolveAssetUrl(raw: string, baseUrl: URL): string | null {
  try {
    const resolved = new URL(raw, baseUrl);
    if (resolved.protocol !== "http:" && resolved.protocol !== "https:") {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
}

function extractLogoCandidates(html: string, pageUrl: string): string[] {
  const baseUrl = new URL(pageUrl);
  const candidates: string[] = [];
  const seen = new Set<string>();

  function add(raw: string | undefined) {
    if (!raw) return;
    const url = resolveAssetUrl(raw, baseUrl);
    if (url && !seen.has(url)) {
      seen.add(url);
      candidates.push(url);
    }
  }

  const appleIcon = html.match(
    /<link[^>]+rel=["'][^"']*apple-touch-icon[^"']*["'][^>]+href=["']([^"']+)["']/i
  );
  add(appleIcon?.[1]);

  const iconTags = html.matchAll(
    /<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*>/gi
  );
  for (const tag of iconTags) {
    const href = tag[0].match(/href=["']([^"']+)["']/i)?.[1];
    add(href);
  }

  const ogImage = html.match(
    /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i
  );
  add(ogImage?.[1]);

  const twitterImage = html.match(
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i
  );
  add(twitterImage?.[1]);

  return candidates.slice(0, 6);
}

function extractStyleSnippet(html: string): string {
  const chunks: string[] = [];
  const styleBlocks = html.match(/<style[^>]*>([\s\S]*?)<\/style>/gi) ?? [];
  for (const block of styleBlocks.slice(0, 3)) {
    chunks.push(block.replace(/<\/?style[^>]*>/gi, "").slice(0, 4000));
  }
  const inlineStyles = html.match(/\sstyle=["'][^"']{0,200}["']/gi) ?? [];
  chunks.push(inlineStyles.slice(0, 40).join("\n"));
  return chunks.join("\n\n").slice(0, 12_000);
}

export function extractBrandingSignals(
  html: string,
  pageUrl: string
): WebsiteBrandingSignals {
  return {
    pageUrl,
    pageTitle: extractTitle(html),
    themeColor: extractThemeColor(html),
    cssVariables: extractCssVariables(html),
    hexColors: extractHexColors(html),
    logoCandidates: extractLogoCandidates(html, pageUrl),
    styleSnippet: extractStyleSnippet(html),
  };
}

function avatarFromTitle(title: string, businessNameHint?: string): string {
  const source = businessNameHint?.trim() || title.trim();
  const letter = source.replace(/[^a-zA-Z0-9]/g, "").charAt(0);
  return (letter || "Q").toUpperCase().slice(0, 3);
}

function sanitizeBranding(parsed: {
  primary_color?: string;
  avatar_text?: string;
  widget_user_bubble_color?: string | null;
  widget_panel_background?: string;
  widget_messages_background?: string;
  logoUrl?: string | null;
}, fallback: WebsiteBrandingSignals, businessNameHint?: string): InferredWidgetBranding {
  const primary =
    normalizeHexColor(parsed.primary_color ?? "") ??
    fallback.themeColor ??
    fallback.hexColors[0] ??
    "#6366f1";

  return {
    primary_color: primary,
    avatar_text: (parsed.avatar_text?.trim() || avatarFromTitle(fallback.pageTitle, businessNameHint)).slice(0, 3),
    widget_user_bubble_color: parsed.widget_user_bubble_color
      ? normalizeHexColor(parsed.widget_user_bubble_color)
      : null,
    widget_panel_background:
      normalizeHexColor(parsed.widget_panel_background ?? "") ??
      DEFAULT_WIDGET_PANEL_BACKGROUND,
    widget_messages_background:
      normalizeHexColor(parsed.widget_messages_background ?? "") ??
      DEFAULT_WIDGET_MESSAGES_BACKGROUND,
    logoUrl: parsed.logoUrl ?? fallback.logoCandidates[0] ?? null,
  };
}

export async function inferWidgetBranding(
  signals: WebsiteBrandingSignals,
  businessNameHint?: string
): Promise<InferredWidgetBranding> {
  if (!process.env.OPENAI_API_KEY) {
    return sanitizeBranding({}, signals, businessNameHint);
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const response = await getClient().chat.completions.create({
    model,
    temperature: 0.2,
    max_tokens: 800,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: `You infer chat widget branding from a company's website signals.
Return JSON:
{
  "primary_color": "#RRGGBB",
  "avatar_text": "1-3 letter initials",
  "widget_user_bubble_color": "#RRGGBB or null",
  "widget_panel_background": "#RRGGBB",
  "widget_messages_background": "#RRGGBB"
}

Rules:
- primary_color: the brand's main accent (buttons, links, header). Prefer theme-color or CSS brand variables when present.
- widget_user_bubble_color: usually same as primary unless the site uses a distinct accent for CTAs; null to match primary.
- widget_panel_background: chat panel/card background — usually white or the site's light surface color.
- widget_messages_background: slightly off-white messages area if the site uses one; otherwise #fafafa.
- avatar_text: initials from the business name (not the domain).
- All colors must be 6-digit hex.`,
      },
      {
        role: "user",
        content: JSON.stringify({
          businessNameHint,
          pageTitle: signals.pageTitle,
          themeColor: signals.themeColor,
          cssVariables: signals.cssVariables,
          detectedColors: signals.hexColors.slice(0, 16),
          styleSnippet: signals.styleSnippet.slice(0, 8000),
        }),
      },
    ],
  });

  const raw = response.choices[0]?.message?.content;
  if (!raw) {
    return sanitizeBranding({}, signals, businessNameHint);
  }

  try {
    const parsed = JSON.parse(raw) as {
      primary_color?: string;
      avatar_text?: string;
      widget_user_bubble_color?: string | null;
      widget_panel_background?: string;
      widget_messages_background?: string;
    };
    return sanitizeBranding(
      { ...parsed, logoUrl: signals.logoCandidates[0] ?? null },
      signals,
      businessNameHint
    );
  } catch (error) {
    logger.error("Failed to parse website branding inference", error);
    return sanitizeBranding({}, signals, businessNameHint);
  }
}

export async function extractWebsiteBranding(
  websiteUrl: string,
  businessNameHint?: string
): Promise<InferredWidgetBranding> {
  const normalized = normalizeWebsiteUrl(websiteUrl);
  assertSafePublicUrl(normalized);
  const html = await fetchPageHtml(normalized);
  const signals = extractBrandingSignals(html, normalized);
  return inferWidgetBranding(signals, businessNameHint);
}
