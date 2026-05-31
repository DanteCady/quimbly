"use client";

import { ClientThemeProvider } from "@wrksz/themes/client/provider";
import type { ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <ClientThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      {children}
    </ClientThemeProvider>
  );
}
