import { revalidatePath } from "next/cache";
import { jsonError, jsonOk, parseJsonBody, requireAuth } from "@/lib/api-utils";
import {
  CHATBOT_LOGO_BUCKET,
  CHATBOT_LOGO_MAX_BYTES,
  CHATBOT_LOGO_ACCEPT,
  chatbotLogoStoragePath,
  logoExtensionForMime,
} from "@/lib/chatbot-logo";
import { logger } from "@/lib/logger";
import { planContextFromProfile, resolvePlan } from "@/lib/plans";
import { assertSafePublicUrl } from "@/lib/url-safety";
import { websiteStyleImportSchema } from "@/lib/validations";
import { extractWebsiteBranding } from "@/services/website-branding";

export const runtime = "nodejs";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const LOGO_FETCH_TIMEOUT_MS = 12_000;

async function importLogoFromUrl(
  supabase: Awaited<ReturnType<typeof requireAuth>>["supabase"],
  userId: string,
  chatbotId: string,
  logoUrl: string
): Promise<string | null> {
  try {
    assertSafePublicUrl(logoUrl);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), LOGO_FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(logoUrl, {
        signal: controller.signal,
        redirect: "follow",
        headers: { Accept: "image/*" },
      });

      if (!response.ok) return null;

      const contentType = response.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
      if (
        !CHATBOT_LOGO_ACCEPT.includes(
          contentType as (typeof CHATBOT_LOGO_ACCEPT)[number]
        )
      ) {
        return null;
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      if (buffer.byteLength === 0 || buffer.byteLength > CHATBOT_LOGO_MAX_BYTES) {
        return null;
      }

      const extension = logoExtensionForMime(contentType);
      if (!extension) return null;

      const path = chatbotLogoStoragePath(userId, chatbotId, extension);
      const { error: uploadError } = await supabase.storage
        .from(CHATBOT_LOGO_BUCKET)
        .upload(path, buffer, {
          upsert: true,
          contentType,
          cacheControl: "3600",
        });

      if (uploadError) {
        logger.error("Website logo import upload failed", uploadError);
        return null;
      }

      const { data } = supabase.storage.from(CHATBOT_LOGO_BUCKET).getPublicUrl(path);
      return data.publicUrl;
    } finally {
      clearTimeout(timeout);
    }
  } catch (error) {
    logger.error("Website logo import fetch failed", error);
    return null;
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuth();
    if (auth.response) return auth.response;

    const { id } = await params;
    const { data, error } = await parseJsonBody(request, websiteStyleImportSchema);
    if (error) return error;

    const { data: chatbot, error: chatbotError } = await auth.supabase
      .from("chatbots")
      .select("id, business_name, website_url")
      .eq("id", id)
      .eq("user_id", auth.user!.id)
      .single();

    if (chatbotError || !chatbot) {
      return jsonError("Chatbot not found", 404);
    }

    const { data: profile } = await auth.supabase
      .from("profiles")
      .select("plan, email")
      .eq("id", auth.user!.id)
      .single();

    const plan = resolvePlan(
      profile
        ? planContextFromProfile(profile)
        : { plan: "free", email: auth.user!.email ?? null }
    );

    if (!plan.widgetCustomization) {
      return jsonError("Upgrade to Pro to customize widget styling", 403);
    }

    const branding = await extractWebsiteBranding(
      data!.websiteUrl,
      chatbot.business_name
    );

    let logoUrl: string | null = null;
    if (branding.logoUrl) {
      logoUrl = await importLogoFromUrl(
        auth.supabase,
        auth.user!.id,
        id,
        branding.logoUrl
      );
    }

    const { error: updateError } = await auth.supabase
      .from("chatbots")
      .update({
        primary_color: branding.primary_color,
        avatar_text: branding.avatar_text,
        widget_user_bubble_color: branding.widget_user_bubble_color,
        widget_panel_background: branding.widget_panel_background,
        widget_messages_background: branding.widget_messages_background,
        logo_url: logoUrl,
        website_url: chatbot.website_url || data!.websiteUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", auth.user!.id);

    if (updateError) {
      logger.error("Website style import save failed", updateError);
      return jsonError("Failed to save widget styling", 500);
    }

    revalidatePath(`/dashboard/chatbots/${id}/builder`);

    return jsonOk({
      primary_color: branding.primary_color,
      avatar_text: branding.avatar_text,
      widget_user_bubble_color: branding.widget_user_bubble_color,
      widget_panel_background: branding.widget_panel_background,
      widget_messages_background: branding.widget_messages_background,
      logo_url: logoUrl,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to import website styling";
    logger.error("Website style import failed", err);
    return jsonError(message, 400);
  }
}
