import { revalidatePath } from "next/cache";
import { jsonError, jsonOk, requireAuth } from "@/lib/api-utils";
import {
  CHATBOT_LOGO_BUCKET,
  chatbotLogoStoragePath,
  logoExtensionForMime,
  validateChatbotLogoFile,
} from "@/lib/chatbot-logo";
import { logger } from "@/lib/logger";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function getOwnedChatbot(
  chatbotId: string,
  userId: string,
  supabase: Awaited<ReturnType<typeof requireAuth>>["supabase"]
) {
  const { data, error } = await supabase
    .from("chatbots")
    .select("id, logo_url")
    .eq("id", chatbotId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return data;
}

async function requireWidgetCustomization(
  auth: Awaited<ReturnType<typeof requireAuth>>
) {
  if (auth.response) return auth.response;

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select("plan, email")
    .eq("id", auth.user!.id)
    .single();

  const plan = resolvePlan(
    profile
      ? planContextFromProfile({
          plan: profile.plan,
          email: profile.email,
        })
      : { plan: "free", email: null }
  );

  if (!plan.widgetCustomization) {
    return jsonError("Upgrade to Pro to customize your widget logo", 403);
  }

  return null;
}

function publicLogoUrl(supabase: Awaited<ReturnType<typeof requireAuth>>["supabase"], path: string) {
  const { data } = supabase.storage.from(CHATBOT_LOGO_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const planError = await requireWidgetCustomization(auth);
    if (planError) return planError;

    const { id } = await params;
    const chatbot = await getOwnedChatbot(id, auth.user!.id, auth.supabase);
    if (!chatbot) {
      return jsonError("Chatbot not found", 404);
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return jsonError("No file uploaded", 400);
    }

    const validationError = validateChatbotLogoFile(file);
    if (validationError) {
      return jsonError(validationError, 400);
    }

    const extension = logoExtensionForMime(file.type);
    if (!extension) {
      return jsonError("Unsupported image type", 400);
    }

    const path = chatbotLogoStoragePath(auth.user!.id, id, extension);
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await auth.supabase.storage
      .from(CHATBOT_LOGO_BUCKET)
      .upload(path, buffer, {
        upsert: true,
        contentType: file.type,
        cacheControl: "3600",
      });

    if (uploadError) {
      logger.error("Chatbot logo upload failed", uploadError);
      return jsonError("Failed to upload logo", 500);
    }

    const logoUrl = publicLogoUrl(auth.supabase, path);
    const { error: updateError } = await auth.supabase
      .from("chatbots")
      .update({
        logo_url: logoUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", auth.user!.id);

    if (updateError) {
      logger.error("Chatbot logo URL save failed", updateError);
      return jsonError("Failed to save logo", 500);
    }

    revalidatePath(`/dashboard/chatbots/${id}/builder`);
    revalidatePath(`/dashboard/chatbots/${id}`);

    return jsonOk({ logo_url: logoUrl });
  } catch (err) {
    logger.error("Chatbot logo POST failed", err);
    return jsonError("Failed to upload logo", 500);
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const planError = await requireWidgetCustomization(auth);
    if (planError) return planError;

    const { id } = await params;
    const chatbot = await getOwnedChatbot(id, auth.user!.id, auth.supabase);
    if (!chatbot) {
      return jsonError("Chatbot not found", 404);
    }

    const { data: objects } = await auth.supabase.storage
      .from(CHATBOT_LOGO_BUCKET)
      .list(`${auth.user!.id}/${id}`);

    const paths = (objects ?? [])
      .filter((item) => item.name.startsWith("logo."))
      .map((item) => `${auth.user!.id}/${id}/${item.name}`);

    if (paths.length > 0) {
      await auth.supabase.storage.from(CHATBOT_LOGO_BUCKET).remove(paths);
    }

    const { error: updateError } = await auth.supabase
      .from("chatbots")
      .update({
        logo_url: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", auth.user!.id);

    if (updateError) {
      logger.error("Chatbot logo remove failed", updateError);
      return jsonError("Failed to remove logo", 500);
    }

    revalidatePath(`/dashboard/chatbots/${id}/builder`);
    revalidatePath(`/dashboard/chatbots/${id}`);

    return jsonOk({ logo_url: null });
  } catch (err) {
    logger.error("Chatbot logo DELETE failed", err);
    return jsonError("Failed to remove logo", 500);
  }
}
