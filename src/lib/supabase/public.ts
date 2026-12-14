import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "./configured";

/**
 * Cookie-less client for public reads. Safe to use inside "use cache"
 * scopes because it never touches request data. RLS limits it to published rows.
 */
export function publicClient() {
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
