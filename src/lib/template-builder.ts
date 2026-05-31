export type TemplateBlockType =
  | "welcome"
  | "knowledge"
  | "pre_chat_gate"
  | "lead_capture"
  | "behavior"
  | "publish";

export interface TemplateBlock {
  id: string;
  type: TemplateBlockType;
  label: string;
  description: string;
  enabled: boolean;
  required?: boolean;
}

export const TEMPLATE_BLOCK_META: Record<
  TemplateBlockType,
  { label: string; description: string; required?: boolean }
> = {
  welcome: {
    label: "Welcome & appearance",
    description: "Greeting, colors, and widget placement.",
    required: true,
  },
  knowledge: {
    label: "Knowledge base",
    description: "FAQs and content the bot answers from.",
    required: true,
  },
  pre_chat_gate: {
    label: "Pre-chat form",
    description: "Collect visitor details before the first message.",
  },
  lead_capture: {
    label: "Lead capture",
    description: "Fallback prompts when the bot cannot answer.",
  },
  behavior: {
    label: "Tone & behavior",
    description: "Voice, fallback message, and escalation rules.",
    required: true,
  },
  publish: {
    label: "Publish & embed",
    description: "Go live and copy the embed script.",
    required: true,
  },
};

export function createTemplateBlock(type: TemplateBlockType): TemplateBlock {
  const meta = TEMPLATE_BLOCK_META[type];
  return {
    id: `${type}-${crypto.randomUUID()}`,
    type,
    label: meta.label,
    description: meta.description,
    enabled: true,
    required: meta.required,
  };
}

export function defaultTemplateLayout(): TemplateBlock[] {
  return (
    [
      "welcome",
      "knowledge",
      "pre_chat_gate",
      "lead_capture",
      "behavior",
      "publish",
    ] as TemplateBlockType[]
  ).map(createTemplateBlock);
}

export function normalizeTemplateLayout(raw: unknown): TemplateBlock[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return defaultTemplateLayout();
  }

  const blocks = raw
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const block = entry as Partial<TemplateBlock>;
      if (!block.type || !(block.type in TEMPLATE_BLOCK_META)) return null;
      const meta = TEMPLATE_BLOCK_META[block.type as TemplateBlockType];
      return {
        id: block.id ?? createTemplateBlock(block.type as TemplateBlockType).id,
        type: block.type as TemplateBlockType,
        label: block.label ?? meta.label,
        description: block.description ?? meta.description,
        enabled: block.required ? true : (block.enabled ?? true),
        required: meta.required,
      } satisfies TemplateBlock;
    })
    .filter(Boolean) as TemplateBlock[];

  return blocks.length > 0 ? blocks : defaultTemplateLayout();
}

export function enabledTemplateBlocks(layout: TemplateBlock[]): TemplateBlock[] {
  return layout.filter((block) => block.enabled || block.required);
}

export function buildLayoutFromFeatures(features: {
  preChatGate: boolean;
  leadCapture: boolean;
}): TemplateBlock[] {
  const types: TemplateBlockType[] = ["welcome", "knowledge"];

  if (features.preChatGate) types.push("pre_chat_gate");
  if (features.leadCapture) types.push("lead_capture");

  types.push("behavior", "publish");

  return types.map(createTemplateBlock);
}

export function readTemplateFeatures(layout: TemplateBlock[]) {
  const normalized = normalizeTemplateLayout(layout);
  return {
    preChatGate: normalized.some(
      (block) => block.type === "pre_chat_gate" && block.enabled
    ),
    leadCapture: normalized.some(
      (block) => block.type === "lead_capture" && block.enabled
    ),
  };
}
