const FORBIDDEN_KEYS = new Set([
  "password",
  "token",
  "secret",
  "authorization",
  "cookie",
  "email",
  "name",
  "phone",
  "message",
  "content",
  "prompt",
  "reply",
]);

const MAX_STRING_LENGTH = 500;
const MAX_PROPERTIES = 32;

function sanitizeValue(value: unknown): unknown {
  if (typeof value === "string") {
    return value.length > MAX_STRING_LENGTH
      ? value.slice(0, MAX_STRING_LENGTH)
      : value;
  }

  if (Array.isArray(value)) {
    return value.slice(0, 10).map(sanitizeValue);
  }

  if (value && typeof value === "object") {
    return sanitizeProperties(value as Record<string, unknown>);
  }

  return value;
}

export function sanitizeProperties(
  properties: Record<string, unknown> = {}
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};
  let count = 0;

  for (const [key, value] of Object.entries(properties)) {
    if (count >= MAX_PROPERTIES) break;

    const normalized = key.toLowerCase();
    if (FORBIDDEN_KEYS.has(normalized)) continue;
    if (normalized.includes("password") || normalized.includes("secret")) {
      continue;
    }

    sanitized[key] = sanitizeValue(value);
    count += 1;
  }

  return sanitized;
}
