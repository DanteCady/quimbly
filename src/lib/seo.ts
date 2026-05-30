import type { Metadata } from "next";
import { getAppUrl } from "@/lib/utils";

const SITE_NAME = "Quimbly";
const DEFAULT_DESCRIPTION =
  "Launch an AI chatbot for your business in minutes. Train on your website, FAQs, and docs. Embed anywhere. Capture leads.";

export function getCanonicalUrl(path = "/"): string {
  const base = getAppUrl().replace(/\/$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized === "/" ? "" : normalized}`;
}

export interface PageSeoOptions {
  title: string;
  description?: string;
  path?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export function createMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  ogImage,
  noIndex = false,
}: PageSeoOptions): Metadata {
  const canonical = getCanonicalUrl(path);
  const fullTitle = title === SITE_NAME ? title : `${title} | ${SITE_NAME}`;
  const image = ogImage ?? `${getAppUrl()}/og.png`;

  return {
    title: fullTitle,
    description,
    metadataBase: new URL(getAppUrl()),
    alternates: { canonical },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [{ url: image, width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: getAppUrl(),
    logo: `${getAppUrl()}/logo.png`,
    description: DEFAULT_DESCRIPTION,
    sameAs: [
      "https://twitter.com/Quimbly",
      "https://linkedin.com/company/Quimbly",
      "https://github.com/Quimbly",
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: getAppUrl(),
    description: DEFAULT_DESCRIPTION,
    potentialAction: {
      "@type": "SearchAction",
      target: `${getAppUrl()}/docs?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function softwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: DEFAULT_DESCRIPTION,
    offers: {
      "@type": "AggregateOffer",
      lowPrice: "19",
      highPrice: "199",
      priceCurrency: "USD",
      offerCount: "4",
    },
  };
}

export function jsonLdScript(data: Record<string, unknown> | Record<string, unknown>[]) {
  return {
    __html: JSON.stringify(data),
  };
}
