import { redirect } from "next/navigation";

export default async function TemplateLicensesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/dashboard/templates/${id}/edit`);
}
