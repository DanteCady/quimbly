import { assertSafePublicUrl, normalizeWebsiteUrl } from "@/lib/url-safety";

const FETCH_TIMEOUT_MS = 12_000;
const MAX_HTML_BYTES = 500_000;
const MAX_PAGES = 8;
const MAX_TEXT_CHARS = 24_000;
const USER_AGENT = "QuimblyBot/1.0 (+https://quimbly.com; knowledge-import)";

export interface ScrapedPage {
  url: string;
  title: string;
  text: string;
}

export interface ScrapeResult {
  startUrl: string;
  pages: ScrapedPage[];
}

const PRIORITY_PATHS = [
  "/about",
  "/services",
  "/service",
  "/faq",
  "/faqs",
  "/contact",
  "/pricing",
  "/products",
  "/product",
];

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function htmlToText(html: string): string {
  const withoutNoise = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");

  const withBreaks = withoutNoise
    .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|li|br|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ");

  return decodeBasicEntities(withBreaks)
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function extractTitle(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match?.[1]) return "Untitled page";
  return decodeBasicEntities(match[1].replace(/<[^>]+>/g, "").trim()) || "Untitled page";
}

function extractLinks(html: string, baseUrl: URL): string[] {
  const links = new Set<string>();
  const pattern = /<a[^>]+href=["']([^"'#]+)["']/gi;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(html)) !== null) {
    try {
      const resolved = new URL(match[1], baseUrl);
      if (resolved.protocol !== "http:" && resolved.protocol !== "https:") continue;
      if (resolved.hostname !== baseUrl.hostname) continue;
      resolved.hash = "";
      links.add(resolved.toString());
    } catch {
      // skip invalid href
    }
  }

  return [...links];
}

function rankLink(url: string, origin: string): number {
  try {
    const path = new URL(url).pathname.toLowerCase();
    if (url === origin || path === "/") return 0;
    const priorityIndex = PRIORITY_PATHS.findIndex(
      (segment) => path === segment || path.startsWith(`${segment}/`)
    );
    if (priorityIndex >= 0) return 1 + priorityIndex;
    return 100 + path.length;
  } catch {
    return 999;
  }
}

export async function fetchPageHtml(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": USER_AGENT,
      },
    });

    if (!response.ok) {
      throw new Error(`Could not fetch ${url} (${response.status})`);
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
      throw new Error("URL did not return an HTML page");
    }

    const buffer = await response.arrayBuffer();
    if (buffer.byteLength > MAX_HTML_BYTES) {
      throw new Error("Page is too large to import");
    }

    return new TextDecoder("utf-8", { fatal: false }).decode(buffer);
  } finally {
    clearTimeout(timeout);
  }
}

export async function scrapeWebsite(startUrl: string): Promise<ScrapeResult> {
  const normalizedStart = normalizeWebsiteUrl(startUrl);
  const baseUrl = assertSafePublicUrl(normalizedStart);
  const origin = baseUrl.origin;

  const visited = new Set<string>();
  const queue: string[] = [normalizedStart];
  const pages: ScrapedPage[] = [];
  let combinedChars = 0;

  while (queue.length > 0 && pages.length < MAX_PAGES) {
    queue.sort((a, b) => rankLink(a, origin) - rankLink(b, origin));
    const nextUrl = queue.shift();
    if (!nextUrl || visited.has(nextUrl)) continue;

    visited.add(nextUrl);
    assertSafePublicUrl(nextUrl);

    const html = await fetchPageHtml(nextUrl);
    const text = htmlToText(html);
    if (text.length < 80) continue;

    const trimmedText =
      combinedChars + text.length > MAX_TEXT_CHARS
        ? text.slice(0, Math.max(0, MAX_TEXT_CHARS - combinedChars))
        : text;

    if (trimmedText.length < 80) break;

    pages.push({
      url: nextUrl,
      title: extractTitle(html),
      text: trimmedText,
    });
    combinedChars += trimmedText.length;

    if (pages.length === 1) {
      const discovered = extractLinks(html, new URL(nextUrl))
        .filter((link) => !visited.has(link) && !queue.includes(link))
        .sort((a, b) => rankLink(a, origin) - rankLink(b, origin));
      queue.push(...discovered.slice(0, 12));
    }

    if (combinedChars >= MAX_TEXT_CHARS) break;
  }

  if (pages.length === 0) {
    throw new Error("No readable content found on that website");
  }

  return { startUrl: normalizedStart, pages };
}
