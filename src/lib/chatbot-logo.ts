export const CHATBOT_LOGO_MAX_BYTES = 25 * 1024 * 1024;

export const CHATBOT_LOGO_ACCEPT = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
] as const;

export const CHATBOT_LOGO_BUCKET = "chatbot-assets";

export function chatbotLogoStoragePath(
  userId: string,
  chatbotId: string,
  extension: string
) {
  return `${userId}/${chatbotId}/logo.${extension}`;
}

export function logoExtensionForMime(mime: string): string | null {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    case "image/svg+xml":
      return "svg";
    default:
      return null;
  }
}

export function validateChatbotLogoFile(file: File): string | null {
  if (!CHATBOT_LOGO_ACCEPT.includes(file.type as (typeof CHATBOT_LOGO_ACCEPT)[number])) {
    return "Upload a JPG, PNG, WebP, GIF, or SVG image.";
  }
  if (file.size > CHATBOT_LOGO_MAX_BYTES) {
    return "Logo must be 25MB or smaller.";
  }
  return null;
}
