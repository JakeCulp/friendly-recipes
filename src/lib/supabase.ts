import { createClient } from "@supabase/supabase-js";

function getSupabaseUrl() {
  const url =
    import.meta.env.PUBLIC_SUPABASE_URL ?? process.env.PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error("Missing PUBLIC_SUPABASE_URL");
  }
  return url;
}

function getAnonKey() {
  const key =
    import.meta.env.PUBLIC_SUPABASE_ANON_KEY ??
    process.env.PUBLIC_SUPABASE_ANON_KEY;
  if (!key) {
    throw new Error("Missing PUBLIC_SUPABASE_ANON_KEY");
  }
  return key;
}

export function createBrowserClient() {
  return createClient(getSupabaseUrl(), getAnonKey());
}

export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY");
  }
  return createClient(getSupabaseUrl(), key);
}
