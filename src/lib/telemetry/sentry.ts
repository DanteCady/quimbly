import * as Sentry from "@sentry/nextjs";

export function setSentryUser(userId: string | null) {
  if (!userId) {
    Sentry.setUser(null);
    return;
  }
  Sentry.setUser({ id: userId });
}

export function setSentryTags(tags: Record<string, string | undefined>) {
  for (const [key, value] of Object.entries(tags)) {
    if (value) Sentry.setTag(key, value);
  }
}

export function captureApiError(
  err: unknown,
  context: Record<string, string | undefined>
) {
  Sentry.withScope((scope) => {
    for (const [key, value] of Object.entries(context)) {
      if (value) scope.setTag(key, value);
    }
    Sentry.captureException(err);
  });
}

export function scrubSentryEvent<T extends Sentry.ErrorEvent>(event: T): T {
  if (event.request?.headers) {
    delete event.request.headers.cookie;
    delete event.request.headers.authorization;
  }
  return event;
}
