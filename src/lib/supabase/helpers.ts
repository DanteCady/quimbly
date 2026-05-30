export function relationName(
  relation: { name: string } | { name: string }[] | null | undefined
): string | undefined {
  if (!relation) return undefined;
  if (Array.isArray(relation)) return relation[0]?.name;
  return relation.name;
}
