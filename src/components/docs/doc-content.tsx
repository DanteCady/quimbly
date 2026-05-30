import Link from "next/link";
import { getDocContent } from "@/content/docs/content";

interface Props {
  slug: string;
}

export function DocContent({ slug }: Props) {
  const sections = getDocContent(slug);

  return (
    <div className="prose prose-zinc dark:prose-invert max-w-none">
      {sections.map((section, i) => (
        <section key={i} className="mb-8">
          {section.heading && (
            <h2 className="text-xl font-semibold mb-3">{section.heading}</h2>
          )}
          {section.paragraphs?.map((p, j) => (
            <p key={j} className="text-muted-foreground leading-relaxed mb-3">
              {p}
            </p>
          ))}
          {section.code && (
            <pre className="bg-muted rounded-lg p-4 text-sm overflow-x-auto mb-4">
              <code>{section.code}</code>
            </pre>
          )}
          {section.list && (
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-4">
              {section.list.map((item, k) => (
                <li key={k}>{item}</li>
              ))}
            </ul>
          )}
          {section.link && (
            <Link href={section.link.href} className="text-primary hover:underline text-sm">
              {section.link.label}
            </Link>
          )}
        </section>
      ))}
    </div>
  );
}
