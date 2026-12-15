/**
 * Validated build/runtime environment. Only public, non-sensitive `VITE_`
 * values belong here (docs/deployment.md). The service-role key must never
 * reach the browser.
 *
 * Deliberately validated by hand rather than with Zod: this module runs at
 * startup, and importing Zod here pulled the whole library (~265 KB source)
 * into the critical-path entry chunk. Zod still validates all user input — it
 * now loads with the form/search chunks that need it (docs/launch-audit.md
 * §Performance).
 */
interface Env {
  VITE_SUPABASE_URL: string;
  VITE_SUPABASE_ANON_KEY: string;
}

function isUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

function readEnv(source: Record<string, unknown>): Env {
  const issues: string[] = [];
  const url = source.VITE_SUPABASE_URL;
  const anonKey = source.VITE_SUPABASE_ANON_KEY;

  if (!isUrl(url)) issues.push('  - VITE_SUPABASE_URL: VITE_SUPABASE_URL must be a valid URL');
  if (typeof anonKey !== 'string' || anonKey.length === 0) {
    issues.push('  - VITE_SUPABASE_ANON_KEY: VITE_SUPABASE_ANON_KEY must not be empty');
  }

  if (issues.length > 0 || !isUrl(url) || typeof anonKey !== 'string') {
    throw new Error(
      `Invalid environment configuration:\n${issues.join('\n')}\n\n` +
        'Copy frontend/.env.example to frontend/.env and provide the values.',
    );
  }

  return { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anonKey };
}

export const env: Env = readEnv(import.meta.env);
