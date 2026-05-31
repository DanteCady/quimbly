import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const widgetCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function withWidgetCors(response: NextResponse) {
  Object.entries(widgetCorsHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonError(
  message: string,
  status = 400,
  details?: unknown
) {
  return NextResponse.json(
    { success: false, error: message, ...(details ? { details } : {}) },
    { status }
  );
}

export async function requireAuth() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, supabase, response: jsonError("Unauthorized", 401) };
  }

  return { user, supabase, response: null };
}

export async function parseJsonBody<T>(
  request: Request,
  schema: { safeParse: (data: unknown) => { success: true; data: T } | { success: false; error: { flatten: () => unknown } } }
) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return { data: null, error: jsonError("Invalid JSON body", 400) };
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return {
      data: null,
      error: jsonError("Validation failed", 400, parsed.error.flatten()),
    };
  }

  return { data: parsed.data, error: null };
}
