type LogLevel = "info" | "warn" | "error";

interface LogPayload {
  message: string;
  context?: Record<string, unknown>;
  error?: unknown;
}

function log(level: LogLevel, payload: LogPayload) {
  const entry = {
    level,
    timestamp: new Date().toISOString(),
    service: "Quimbly",
    ...payload,
    error:
      payload.error instanceof Error
        ? { name: payload.error.name, message: payload.error.message }
        : payload.error,
  };

  if (level === "error") {
    console.error(JSON.stringify(entry));
    return;
  }
  if (level === "warn") {
    console.warn(JSON.stringify(entry));
    return;
  }
  console.log(JSON.stringify(entry));
}

export const logger = {
  info: (message: string, context?: Record<string, unknown>) =>
    log("info", { message, context }),
  warn: (message: string, context?: Record<string, unknown>) =>
    log("warn", { message, context }),
  error: (
    message: string,
    error?: unknown,
    context?: Record<string, unknown>
  ) => log("error", { message, error, context }),
};
