import { createServiceClient } from "@/lib/supabase/admin";

export async function findActiveConversation(
  chatbotId: string,
  visitorId: string
): Promise<string | null> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("conversations")
    .select("id")
    .eq("chatbot_id", chatbotId)
    .eq("visitor_id", visitorId)
    .eq("status", "active")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data?.id ?? null;
}

export async function resolveConversationId(
  chatbotId: string,
  visitorId: string,
  userId: string,
  source: "widget" | "preview" | "demo",
  providedId?: string,
  metadata?: Record<string, unknown>
): Promise<string> {
  const supabase = createServiceClient();

  if (providedId) {
    const { data } = await supabase
      .from("conversations")
      .select("id, status, visitor_id, chatbot_id, metadata")
      .eq("id", providedId)
      .single();

    if (
      data &&
      data.chatbot_id === chatbotId &&
      data.visitor_id === visitorId &&
      data.status === "active"
    ) {
      if (metadata && Object.keys(metadata).length > 0) {
        await mergeConversationMetadata(data.id, metadata);
      }
      return data.id;
    }
  }

  const activeId = await findActiveConversation(chatbotId, visitorId);
  if (activeId) {
    if (metadata && Object.keys(metadata).length > 0) {
      await mergeConversationMetadata(activeId, metadata);
    }
    return activeId;
  }

  const { data: created, error } = await supabase
    .from("conversations")
    .insert({
      chatbot_id: chatbotId,
      user_id: userId,
      visitor_id: visitorId,
      source,
      status: "active",
      metadata: metadata ?? {},
    })
    .select("id")
    .single();

  if (error || !created) {
    throw new Error("Failed to create conversation");
  }

  return created.id;
}

export async function mergeConversationMetadata(
  conversationId: string,
  metadata: Record<string, unknown>
): Promise<void> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("conversations")
    .select("metadata")
    .eq("id", conversationId)
    .single();

  const existing =
    data?.metadata && typeof data.metadata === "object" && !Array.isArray(data.metadata)
      ? (data.metadata as Record<string, unknown>)
      : {};

  const { error } = await supabase
    .from("conversations")
    .update({
      metadata: { ...existing, ...metadata },
      updated_at: new Date().toISOString(),
    })
    .eq("id", conversationId);

  if (error) throw new Error("Failed to update conversation metadata");
}

export async function closeConversationSession(
  conversationId: string,
  chatbotId: string,
  visitorId: string,
  resolved: boolean | null,
  rating?: number | null
): Promise<void> {
  const supabase = createServiceClient();

  const { data } = await supabase
    .from("conversations")
    .select("id, status, visitor_id, chatbot_id")
    .eq("id", conversationId)
    .single();

  if (
    !data ||
    data.chatbot_id !== chatbotId ||
    data.visitor_id !== visitorId ||
    data.status !== "active"
  ) {
    throw new Error("Conversation not found");
  }

  const { error } = await supabase
    .from("conversations")
    .update({
      status: "closed",
      resolved,
      rating: rating ?? null,
      closed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", conversationId);

  if (error) throw new Error("Failed to close conversation");
}
