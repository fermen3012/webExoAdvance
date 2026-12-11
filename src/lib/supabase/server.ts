import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { Database } from "./types";

function extractSupabaseProjectRef(url: string): string | null {
  const match = url.match(/https:\/\/([^.]+)\.supabase\.co/i);
  return match ? match[1] : null;
}

/**
 * Validates whether SUPABASE_SERVICE_ROLE_KEY is configured and matches the active NEXT_PUBLIC_SUPABASE_URL project ref.
 */
export function hasValidServiceRoleKey(): boolean {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!serviceKey || serviceKey.includes("placeholder")) return false;

  if (serviceKey.startsWith("sb_secret_")) {
    return true;
  }

  if (serviceKey.startsWith("eyJ")) {
    const parts = serviceKey.split(".");
    if (parts.length !== 3) return false;
    try {
      const payloadJson = Buffer.from(parts[1], "base64url").toString("utf8");
      const payload = JSON.parse(payloadJson) as { ref?: string };
      const urlRef = extractSupabaseProjectRef(supabaseUrl);
      if (urlRef && payload.ref && payload.ref !== urlRef) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Defensive server-side admin client (no cookies dependency).
 * Uses SUPABASE_SERVICE_ROLE_KEY only when it matches the active project ref,
 * safely falling back to anon/publishable key to prevent stale-ref Invalid API Key crashes.
 */
export function createAdminServiceClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-project.supabase.co";
  const fallbackKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "placeholder-key";

  let activeKey = fallbackKey;
  if (hasValidServiceRoleKey()) {
    activeKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  } else if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.warn(
      "[EXO_SUPABASE_WARN] SUPABASE_SERVICE_ROLE_KEY does not match active NEXT_PUBLIC_SUPABASE_URL project ref. Falling back to publishable/anon key."
    );
  }

  return createClient<Database>(supabaseUrl, activeKey);
}

export async function createServerClientInstance() {
  const cookieStore = await cookies();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-project.supabase.co";
  const supabaseAnonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "placeholder-key";

  return createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing user sessions.
        }
      },
    },
  });
}

