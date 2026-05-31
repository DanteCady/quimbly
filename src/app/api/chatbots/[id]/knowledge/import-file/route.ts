import { revalidatePath } from "next/cache";
import { jsonError, jsonOk, requireAuth } from "@/lib/api-utils";
import { validateKnowledgeFile } from "@/lib/knowledge-file";
import { logger } from "@/lib/logger";
import { parseKnowledgeFile } from "@/services/knowledge-file-parser";

export const runtime = "nodejs";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id } = await params;

    const { data: chatbot, error: chatbotError } = await auth.supabase
      .from("chatbots")
      .select("id")
      .eq("id", id)
      .eq("user_id", auth.user!.id)
      .single();

    if (chatbotError || !chatbot) {
      return jsonError("Chatbot not found", 404);
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return jsonError("No file uploaded", 400);
    }

    const validationError = validateKnowledgeFile(file);
    if (validationError) {
      return jsonError(validationError, 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const chunks = await parseKnowledgeFile(buffer, file.name);

    if (chunks.length === 0) {
      return jsonError("No readable text found in that file", 400);
    }

    const { data: lastItem } = await auth.supabase
      .from("chatbot_knowledge_items")
      .select("sort_order")
      .eq("chatbot_id", id)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    let nextSort = (lastItem?.sort_order ?? -1) + 1;
    const rows = chunks.map((chunk) => ({
      chatbot_id: id,
      user_id: auth.user!.id,
      title: chunk.title,
      content: chunk.content,
      source_type: "import" as const,
      sort_order: nextSort++,
    }));

    const { error: insertError } = await auth.supabase
      .from("chatbot_knowledge_items")
      .insert(rows);

    if (insertError) {
      logger.error("Knowledge file import insert failed", insertError);
      return jsonError("Failed to save imported knowledge", 500);
    }

    revalidatePath(`/dashboard/chatbots/${id}/builder`);

    return jsonOk({ imported: rows.length, filename: file.name });
  } catch (err) {
    logger.error("Knowledge file import failed", err);
    const message =
      err instanceof Error ? err.message : "Failed to import file";
    return jsonError(message, 400);
  }
}
