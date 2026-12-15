import type { SupabaseClient } from '@supabase/supabase-js';

import { env } from '@/lib/env';
import type { Database } from '@/types';

export type AppSupabaseClient = SupabaseClient<Database>;

let clientPromise: Promise<AppSupabaseClient> | undefined;

/**
 * The single Supabase client for the browser app, created on first use. Only
 * `src/repositories/**` may import this module (enforced by the
 * `no-restricted-imports` ESLint rule). Uses the public anon key; RLS is the
 * authorization boundary (CLAUDE.md §7).
 *
 * `@supabase/supabase-js` is loaded with a dynamic import so its ~57 KB (gz)
 * chunk stays off the critical rendering path: prerendered pages paint and
 * hydrate first, and the client downloads in parallel (docs/launch-audit.md
 * §Performance).
 */
export function getSupabase(): Promise<AppSupabaseClient> {
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient<Database>(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    }),
  );
  return clientPromise;
}
