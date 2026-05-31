import type { SupabaseClient } from "@supabase/supabase-js";
import type { ClientWorkspace } from "@/types/database";
import type { PlanConfig } from "@/lib/plans";

export interface WorkspaceStats {
  botCount: number;
  liveBotCount: number;
  messagesMtd: number;
  leadsMtd: number;
  conversationsMtd: number;
}

export interface AgencyWorkspaceRow extends ClientWorkspace, WorkspaceStats {}

export interface AgencyRollup {
  clientCount: number;
  activeClientCount: number;
  botCount: number;
  liveBotCount: number;
  messagesMtd: number;
  leadsMtd: number;
  conversationsMtd: number;
  totalRetainer: number;
  plan: PlanConfig;
  messagesUsed: number;
}

export interface WorkspaceDetail extends AgencyWorkspaceRow {
  chatbots: {
    id: string;
    name: string;
    status: string;
    lead_capture_enabled: boolean;
    created_at: string;
  }[];
  recentLeads: {
    id: string;
    name: string;
    email: string;
    created_at: string;
    chatbot_id: string;
  }[];
  recentConversations: {
    id: string;
    created_at: string;
    updated_at: string;
    chatbot_id: string;
    chatbots: { name: string } | { name: string }[] | null;
  }[];
}

function startOfMonthIso(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

type BotRow = {
  id: string;
  client_workspace_id: string | null;
  status: string;
};

function aggregateUsageByWorkspace(
  chatbots: BotRow[],
  usageRows: { chatbot_id: string | null; quantity: number }[]
): Map<string | null, number> {
  const botToWorkspace = new Map(
    chatbots.map((b) => [b.id, b.client_workspace_id])
  );
  const totals = new Map<string | null, number>();

  for (const row of usageRows) {
    if (!row.chatbot_id) continue;
    const workspaceId = botToWorkspace.get(row.chatbot_id) ?? null;
    totals.set(workspaceId, (totals.get(workspaceId) ?? 0) + row.quantity);
  }

  return totals;
}

function countByWorkspace(
  chatbots: BotRow[],
  rows: { chatbot_id: string }[]
): Map<string | null, number> {
  const botToWorkspace = new Map(
    chatbots.map((b) => [b.id, b.client_workspace_id])
  );
  const totals = new Map<string | null, number>();

  for (const row of rows) {
    const workspaceId = botToWorkspace.get(row.chatbot_id) ?? null;
    totals.set(workspaceId, (totals.get(workspaceId) ?? 0) + 1);
  }

  return totals;
}

function botStatsForWorkspace(
  chatbots: BotRow[],
  workspaceId: string
): Pick<WorkspaceStats, "botCount" | "liveBotCount"> {
  const bots = chatbots.filter((b) => b.client_workspace_id === workspaceId);
  return {
    botCount: bots.length,
    liveBotCount: bots.filter((b) => b.status === "live").length,
  };
}

export async function getAgencyWorkspaces(
  supabase: SupabaseClient,
  ownerId: string
): Promise<AgencyWorkspaceRow[]> {
  const monthStart = startOfMonthIso();

  const [workspacesRes, chatbotsRes, usageRes, leadsRes, conversationsRes] =
    await Promise.all([
      supabase
        .from("client_workspaces")
        .select("*")
        .eq("owner_user_id", ownerId)
        .order("company_name", { ascending: true }),
      supabase
        .from("chatbots")
        .select("id, client_workspace_id, status")
        .eq("user_id", ownerId),
      supabase
        .from("usage_events")
        .select("chatbot_id, quantity")
        .eq("user_id", ownerId)
        .eq("event_type", "message")
        .gte("created_at", monthStart),
      supabase
        .from("leads")
        .select("chatbot_id")
        .eq("user_id", ownerId)
        .gte("created_at", monthStart),
      supabase
        .from("conversations")
        .select("chatbot_id")
        .eq("user_id", ownerId)
        .gte("created_at", monthStart),
    ]);

  const workspaces = (workspacesRes.data ?? []) as ClientWorkspace[];
  const chatbots = (chatbotsRes.data ?? []) as BotRow[];
  const messageTotals = aggregateUsageByWorkspace(
    chatbots,
    usageRes.data ?? []
  );
  const leadTotals = countByWorkspace(chatbots, leadsRes.data ?? []);
  const conversationTotals = countByWorkspace(
    chatbots,
    conversationsRes.data ?? []
  );

  return workspaces.map((workspace) => {
    const { botCount, liveBotCount } = botStatsForWorkspace(
      chatbots,
      workspace.id
    );
    return {
      ...workspace,
      botCount,
      liveBotCount,
      messagesMtd: messageTotals.get(workspace.id) ?? 0,
      leadsMtd: leadTotals.get(workspace.id) ?? 0,
      conversationsMtd: conversationTotals.get(workspace.id) ?? 0,
    };
  });
}

export async function getAgencyRollup(
  supabase: SupabaseClient,
  ownerId: string,
  plan: PlanConfig,
  messagesUsed: number
): Promise<AgencyRollup> {
  const workspaces = await getAgencyWorkspaces(supabase, ownerId);

  return {
    clientCount: workspaces.length,
    activeClientCount: workspaces.filter((w) => w.status === "active").length,
    botCount: workspaces.reduce((sum, w) => sum + w.botCount, 0),
    liveBotCount: workspaces.reduce((sum, w) => sum + w.liveBotCount, 0),
    messagesMtd: workspaces.reduce((sum, w) => sum + w.messagesMtd, 0),
    leadsMtd: workspaces.reduce((sum, w) => sum + w.leadsMtd, 0),
    conversationsMtd: workspaces.reduce(
      (sum, w) => sum + w.conversationsMtd,
      0
    ),
    totalRetainer: workspaces.reduce(
      (sum, w) => sum + (w.monthly_retainer ?? 0),
      0
    ),
    plan,
    messagesUsed,
  };
}

export async function getWorkspaceDetail(
  supabase: SupabaseClient,
  workspaceId: string,
  ownerId: string
): Promise<WorkspaceDetail | null> {
  const monthStart = startOfMonthIso();

  const { data: workspace } = await supabase
    .from("client_workspaces")
    .select("*")
    .eq("id", workspaceId)
    .eq("owner_user_id", ownerId)
    .single();

  if (!workspace) return null;

  const ws = workspace as ClientWorkspace;

  const { data: chatbotsData } = await supabase
    .from("chatbots")
    .select("id, name, status, lead_capture_enabled, created_at")
    .eq("user_id", ownerId)
    .eq("client_workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  const chatbots = chatbotsData ?? [];
  const botIds = chatbots.map((b) => b.id);

  const [allChatbotsRes, usageRes, leadsRes, conversationsRes, recentLeadsRes, recentConversationsRes] =
    await Promise.all([
      supabase
        .from("chatbots")
        .select("id, client_workspace_id, status")
        .eq("user_id", ownerId),
      supabase
        .from("usage_events")
        .select("chatbot_id, quantity")
        .eq("user_id", ownerId)
        .eq("event_type", "message")
        .gte("created_at", monthStart),
      supabase
        .from("leads")
        .select("chatbot_id")
        .eq("user_id", ownerId)
        .gte("created_at", monthStart),
      supabase
        .from("conversations")
        .select("chatbot_id")
        .eq("user_id", ownerId)
        .gte("created_at", monthStart),
      botIds.length > 0
        ? supabase
            .from("leads")
            .select("id, name, email, created_at, chatbot_id")
            .eq("user_id", ownerId)
            .in("chatbot_id", botIds)
            .order("created_at", { ascending: false })
            .limit(5)
        : Promise.resolve({ data: [] }),
      botIds.length > 0
        ? supabase
            .from("conversations")
            .select("id, created_at, updated_at, chatbot_id, chatbots(name)")
            .eq("user_id", ownerId)
            .in("chatbot_id", botIds)
            .order("updated_at", { ascending: false })
            .limit(5)
        : Promise.resolve({ data: [] }),
    ]);

  const allChatbots = (allChatbotsRes.data ?? []) as BotRow[];
  const botRows: BotRow[] = chatbots.map((b) => ({
    id: b.id,
    client_workspace_id: workspaceId,
    status: b.status,
  }));

  const messageTotals = aggregateUsageByWorkspace(
    allChatbots.length > 0 ? allChatbots : botRows,
    usageRes.data ?? []
  );
  const leadTotals = countByWorkspace(
    allChatbots.length > 0 ? allChatbots : botRows,
    leadsRes.data ?? []
  );
  const conversationTotals = countByWorkspace(
    allChatbots.length > 0 ? allChatbots : botRows,
    conversationsRes.data ?? []
  );
  const { botCount, liveBotCount } = botStatsForWorkspace(
    allChatbots.length > 0 ? allChatbots : botRows,
    workspaceId
  );

  return {
    ...ws,
    botCount,
    liveBotCount,
    messagesMtd: messageTotals.get(workspaceId) ?? 0,
    leadsMtd: leadTotals.get(workspaceId) ?? 0,
    conversationsMtd: conversationTotals.get(workspaceId) ?? 0,
    chatbots,
    recentLeads: recentLeadsRes.data ?? [],
    recentConversations: recentConversationsRes.data ?? [],
  };
}

export function formatRetainer(amount: number | null): string {
  if (amount == null) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
