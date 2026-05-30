import { DocsSidebar } from "@/components/docs/docs-sidebar";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Documentation",
  description: "Quimbly documentation and guides.",
  path: "/docs",
});

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex gap-8">
        <DocsSidebar />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
