import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { brand } from "@/lib/brand";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const interDisplay = Inter({
  variable: "--font-inter-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Quimbly",
    template: "%s | Quimbly",
  },
  description:
    "Launch an AI chatbot for your business in minutes. Train on your website, FAQs, and docs. Embed anywhere. Capture leads.",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: brand.icons.favicon16, sizes: "16x16", type: "image/png" },
      { url: brand.icons.favicon32, sizes: "32x32", type: "image/png" },
      { url: brand.icons.icon512, sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: brand.icons.apple, sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${interDisplay.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
