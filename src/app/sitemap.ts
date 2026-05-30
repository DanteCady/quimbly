import type { MetadataRoute } from "next";
import { getAppUrl } from "@/lib/utils";
import { DOC_SLUGS } from "@/content/docs";
import { BLOG_SLUGS } from "@/content/blog";
import { SOLUTION_SLUGS } from "@/content/solutions";
import { INTEGRATION_SLUGS } from "@/content/integrations";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getAppUrl();
  const now = new Date();

  const staticPages = [
    "",
    "/pricing",
    "/demo",
    "/login",
    "/signup",
    "/privacy",
    "/terms",
    "/security",
    "/acceptable-use",
    "/subprocessors",
    "/blog",
    "/docs",
    "/solutions",
    "/integrations",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const docPages = DOC_SLUGS.map((slug) => ({
    url: `${base}/docs/${slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const blogPages = BLOG_SLUGS.map((slug) => ({
    url: `${base}/blog/${slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const solutionPages = SOLUTION_SLUGS.map((slug) => ({
    url: `${base}/solutions/${slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const integrationPages = INTEGRATION_SLUGS.map((slug) => ({
    url: `${base}/integrations/${slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...docPages, ...blogPages, ...solutionPages, ...integrationPages];
}
