export interface TemplateStarterKnowledgeItem {
  id: string;
  title: string;
  content: string;
}

export function createStarterKnowledgeItem(
  partial?: Partial<TemplateStarterKnowledgeItem>
): TemplateStarterKnowledgeItem {
  return {
    id: partial?.id ?? crypto.randomUUID(),
    title: partial?.title ?? "",
    content: partial?.content ?? "",
  };
}

export function normalizeStarterKnowledge(raw: unknown): TemplateStarterKnowledgeItem[] {
  if (!Array.isArray(raw)) return [];

  return raw
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const item = entry as Partial<TemplateStarterKnowledgeItem>;
      const title = String(item.title ?? "").trim();
      const content = String(item.content ?? "").trim();
      if (!title || !content) return null;

      return {
        id: item.id ?? crypto.randomUUID(),
        title: title.slice(0, 200),
        content: content.slice(0, 8000),
      };
    })
    .filter(Boolean) as TemplateStarterKnowledgeItem[];
}
