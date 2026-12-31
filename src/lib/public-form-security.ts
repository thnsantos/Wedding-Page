import "server-only";

import { createHmac } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function readJsonBody(request: Request): Promise<unknown | null> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 8192) return null;
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > 8192) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function isHoneypotFilled(body: unknown): boolean {
  return typeof body === "object" && body !== null
    && "website" in body && typeof body.website === "string" && body.website.trim().length > 0;
}

export async function allowPublicSubmission(
  supabase: SupabaseClient,
  request: Request,
  form: "rsvp" | "message" | "gift",
): Promise<boolean> {
  const hmacKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!hmacKey) throw new Error("Supabase server key is not configured.");

  const forwarded = request.headers.get("x-forwarded-for");
  const ip = request.headers.get("x-real-ip") ?? forwarded?.split(",").at(-1)?.trim() ?? "unknown";
  const bucket = createHmac("sha256", hmacKey).update(`${form}:${ip}`).digest("hex");
  const { data, error } = await supabase.rpc("consume_public_form_rate_limit", {
    p_bucket: bucket,
    p_limit: 5,
    p_window_seconds: 600,
  });
  if (error) throw new Error("Unable to check public form rate limit.");
  return data === true;
}
