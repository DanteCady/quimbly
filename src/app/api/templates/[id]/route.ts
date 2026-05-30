import { z } from "zod";
import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import { templateSchema } from "@/lib/validations";
import { logger } from "@/lib/logger";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const templateUpdateSchema = templateSchema.partial().extend({
  status: z.enum(["draft", "published"]).optional(),
});

async function getOwnedTemplate(
  id: string,
  userId: string,
  supabase: Awaited<ReturnType<typeof requireAuth>>["supabase"]
) {
  const { data, error } = await supabase
    .from("bot_templates")
    .select("*")
    .eq("id", id)
    .eq("owner_user_id", userId)
    .single();

  if (error || !data) return null;
  return data;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id } = await params;
    const template = await getOwnedTemplate(id, auth.user!.id, auth.supabase);

    if (!template) {
      return jsonError("Template not found", 404);
    }

    return jsonOk(template);
  } catch (err) {
    logger.error("Template GET failed", err);
    return jsonError("Failed to fetch template", 500);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id } = await params;
    const existing = await getOwnedTemplate(id, auth.user!.id, auth.supabase);

    if (!existing) {
      return jsonError("Template not found", 404);
    }

    const { data, error } = await parseJsonBody(request, templateUpdateSchema);
    if (error) return error;

    const { data: template, error: updateError } = await auth.supabase
      .from("bot_templates")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("owner_user_id", auth.user!.id)
      .select("*")
      .single();

    if (updateError || !template) {
      logger.error("Template update failed", updateError);
      return jsonError("Failed to update template", 500);
    }

    return jsonOk(template);
  } catch (err) {
    logger.error("Template PATCH failed", err);
    return jsonError("Failed to update template", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id } = await params;
    const existing = await getOwnedTemplate(id, auth.user!.id, auth.supabase);

    if (!existing) {
      return jsonError("Template not found", 404);
    }

    const { error: deleteError } = await auth.supabase
      .from("bot_templates")
      .delete()
      .eq("id", id)
      .eq("owner_user_id", auth.user!.id);

    if (deleteError) {
      logger.error("Template delete failed", deleteError);
      return jsonError("Failed to delete template", 500);
    }

    return jsonOk({ deleted: true });
  } catch (err) {
    logger.error("Template DELETE failed", err);
    return jsonError("Failed to delete template", 500);
  }
}
