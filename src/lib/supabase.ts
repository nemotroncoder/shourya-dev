import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const PORTFOLIO_IMAGES_BUCKET = 'portfolio-images';

function stripSurroundingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

const API_PATH_SUFFIX_RE =
  /\/(rest|auth|storage|realtime|functions|graphql)\/v\d+.*$/i;

function normalizeSupabaseUrl(raw: string): {
  url: string;
  error: string | null;
} {
  const cleaned = stripSurroundingQuotes(raw);
  if (!cleaned) {
    return { url: '', error: null };
  }

  if (/YOUR_PROJECT_ID/i.test(cleaned)) {
    return {
      url: '',
      error:
        'VITE_SUPABASE_URL is still set to the placeholder value. Replace it with your real Project URL (https://<project-ref>.supabase.co) from Supabase → Project Settings → API.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    return {
      url: '',
      error:
        'VITE_SUPABASE_URL is not a valid URL. Use your base Supabase Project URL (e.g. https://<project-ref>.supabase.co) with no extra text or spaces.',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      url: '',
      error:
        'VITE_SUPABASE_URL must start with https:// (e.g. https://<project-ref>.supabase.co).',
    };
  }

  if (
    parsed.hostname === 'supabase.com' ||
    parsed.hostname === 'app.supabase.com'
  ) {
    return {
      url: '',
      error:
        'VITE_SUPABASE_URL points to the Supabase Dashboard instead of the API URL. Copy the Project URL (https://<project-ref>.supabase.co) from Project Settings → API.',
    };
  }

  // Hosted *.supabase.co project URLs must only use the origin so supabase-js
  // doesn't build /rest/v1/rest/v1/... (which triggers PostgREST error PGRST125).
  if (parsed.hostname.endsWith('.supabase.co')) {
    return { url: parsed.origin, error: null };
  }

  // For custom proxies / self-hosted instances, preserve base subpath while
  // stripping any mistakenly pasted Supabase API suffix or trailing slashes.
  const strippedPath = parsed.pathname
    .replace(API_PATH_SUFFIX_RE, '')
    .replace(/\/+$/, '');
  return { url: `${parsed.origin}${strippedPath}`, error: null };
}

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = stripSurroundingQuotes(
  import.meta.env.VITE_SUPABASE_ANON_KEY || ''
);
const { url: supabaseUrl, error: urlFormatError } =
  normalizeSupabaseUrl(rawSupabaseUrl);

const missingVars: string[] = [];
if (!rawSupabaseUrl.trim()) missingVars.push('VITE_SUPABASE_URL');
if (!supabaseAnonKey) missingVars.push('VITE_SUPABASE_ANON_KEY');

const placeholderKeyError =
  supabaseAnonKey && /YOUR_SUPABASE_ANON_KEY/i.test(supabaseAnonKey)
    ? 'VITE_SUPABASE_ANON_KEY is still set to the placeholder value. Paste your real anon/publishable key from Supabase → Project Settings → API.'
    : null;

let initError: string | null =
  missingVars.length > 0
    ? `Missing Supabase environment variable${missingVars.length > 1 ? 's' : ''}: ${missingVars.join(', ')}. Configure them in your environment / Netlify settings so projects, reviews, and uploads sync for all visitors.`
    : urlFormatError || placeholderKeyError;

let client: SupabaseClient | null = null;
if (!initError) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      db: { schema: 'public' },
    });
  } catch (err) {
    initError =
      err instanceof Error
        ? `Invalid Supabase configuration: ${err.message}`
        : 'Invalid Supabase configuration.';
  }
}

export const supabaseConfigError: string | null = initError;
export const isSupabaseConfigured = client !== null;

if (supabaseConfigError) {
  console.warn('[Supabase]', supabaseConfigError);
}

export const supabase: SupabaseClient | null = client;

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      supabaseConfigError || 'Supabase client is not configured.'
    );
  }
  return supabase;
}

export function formatSupabaseError(error: unknown, context: string): string {
  if (!error) return `${context}: Unknown Supabase error.`;
  if (typeof error === 'object' && error !== null) {
    const errObj = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };
    const parts = [errObj.message || 'Unknown error'];
    if (errObj.code) parts.push(`(code: ${errObj.code})`);
    if (errObj.details) parts.push(`— ${errObj.details}`);
    if (errObj.hint) parts.push(`Hint: ${errObj.hint}`);
    if (errObj.code === 'PGRST125') {
      parts.push(
        'Hint: Verify VITE_SUPABASE_URL is the base Project URL (https://<project-ref>.supabase.co) with no /rest/v1 path, and that the "public" schema is exposed in Supabase → Settings → API.'
      );
    }
    return `${context}: ${parts.join(' ')}`;
  }
  if (error instanceof Error) {
    return `${context}: ${error.message}`;
  }
  return `${context}: ${String(error)}`;
}
