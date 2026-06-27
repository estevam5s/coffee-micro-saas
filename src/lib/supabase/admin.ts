import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Client com service_role — IGNORA RLS. Use APENAS em código de servidor
 * confiável (webhooks, cron, admin). Nunca exponha ao client.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
