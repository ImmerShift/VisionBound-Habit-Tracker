import { createClient } from '@supabase/supabase-js';

// Read the connection details from the Vite environment (see .env.local).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  // Fail loudly during development so a missing/renamed env var never silently
  // falls back to the old mock behaviour.
  throw new Error(
    'Supabase env vars missing. Copy .env.local.example to .env.local and fill in ' +
      'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then restart the dev server.'
  );
}

/**
 * The single shared Supabase client for the whole app.
 * Handles auth session persistence and token refresh in the browser.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
