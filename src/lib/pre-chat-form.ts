import type { PreChatFormField } from "@/types/database";

export const DEFAULT_PRE_CHAT_FIELDS: PreChatFormField[] = [
  {
    id: "name",
    label: "Name",
    type: "text",
    required: true,
    placeholder: "Your name",
    mapsTo: "name",
  },
  {
    id: "email",
    label: "Email",
    type: "email",
    required: true,
    placeholder: "you@company.com",
    mapsTo: "email",
  },
  {
    id: "phone",
    label: "Phone",
    type: "phone",
    required: false,
    placeholder: "Optional",
    mapsTo: "phone",
  },
];

export function normalizePreChatFields(
  fields: PreChatFormField[] | null | undefined
): PreChatFormField[] {
  if (!fields?.length) return DEFAULT_PRE_CHAT_FIELDS;
  return fields.filter((field) => field.label.trim().length > 0);
}

export function mapPreChatSubmission(
  fields: PreChatFormField[],
  values: Record<string, string>
): {
  name: string;
  email: string;
  phone?: string;
  message?: string;
  metadata: Record<string, string>;
} {
  let name = "";
  let email = "";
  let phone: string | undefined;
  let message: string | undefined;
  const metadata: Record<string, string> = {};

  for (const field of fields) {
    const value = values[field.id]?.trim() ?? "";
    if (!value) continue;

    switch (field.mapsTo) {
      case "name":
        name = value;
        break;
      case "email":
        email = value;
        break;
      case "phone":
        phone = value;
        break;
      case "message":
        message = value;
        break;
      default:
        metadata[field.label] = value;
    }
  }

  if (!name) {
    name = email.split("@")[0] || "Website visitor";
  }

  return { name, email, phone, message, metadata };
}
