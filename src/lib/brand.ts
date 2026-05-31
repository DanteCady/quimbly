/** Single source of truth for Quimbly brand assets (Horizon / ai-governance pattern). */
export const brand = {
  name: "Quimbly",
  tagline: "AI chatbots for your business",
  /** Master mark — regenerate derivatives with `python3 scripts/generate-brand-icons.py`. */
  markSrc: "/brand/quimbly_logo.png",
  icons: {
    favicon16: "/brand/favicon-16.png",
    favicon32: "/brand/favicon-32.png",
    apple: "/brand/apple-touch-icon.png",
    icon512: "/brand/icon-512.png",
  },
  homeHref: "/",
  dashboardHref: "/dashboard",
} as const;

export type BrandLogoSize = "sidebar" | "header" | "auth" | "footer";

export const brandLogoSizes: Record<
  BrandLogoSize,
  { px: number; imageClass: string; wordClass: string }
> = {
  sidebar: {
    px: 32,
    imageClass:
      "h-8 w-8 rounded-lg object-contain ring-1 ring-q-purple/35 shadow-[0_0_20px_-8px_rgba(124,92,255,0.45)]",
    wordClass: "text-sm font-semibold tracking-tight",
  },
  header: {
    px: 80,
    imageClass: "h-20 w-20 object-contain",
    wordClass: "text-lg font-semibold tracking-tight",
  },
  auth: {
    px: 192,
    imageClass: "h-48 w-48 object-contain",
    wordClass: "text-2xl font-semibold tracking-tight",
  },
  footer: {
    px: 80,
    imageClass: "h-20 w-20 object-contain",
    wordClass: "text-lg font-semibold tracking-tight",
  },
};
