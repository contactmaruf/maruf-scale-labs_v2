import { createClient, SupabaseClient } from '@supabase/supabase-js';

function cleanEnvValue(value: string): string {
  return (value || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/^["'`]+|["'`]+$/g, '')
    .trim();
}

export function normalizeSupabaseUrl(raw: string): string {
  let cleaned = cleanEnvValue(raw);
  if (!cleaned) return '';

  const markdownLink = cleaned.match(/^\[[^\]]+\]\(([^)]+)\)$/);
  if (markdownLink?.[1]) {
    cleaned = cleanEnvValue(markdownLink[1]);
  }

  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned)) {
    cleaned = `https://${cleaned.replace(/^\/+/, '')}`;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }
    return parsed.origin;
  } catch {
    return '';
  }
}

function getSupabaseEnv(): { url: string; anonKey: string } {
  const url = normalizeSupabaseUrl(
    process.env.VITE_SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      ''
  );

  const anonKey = cleanEnvValue(
    process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      ''
  );

  return { url, anonKey };
}

export function isServerSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return Boolean(url) && Boolean(anonKey);
}

export function getAnonSupabase(): SupabaseClient | null {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export function getAuthedSupabase(accessToken: string): SupabaseClient | null {
  const { url, anonKey } = getSupabaseEnv();
  const cleanToken = (accessToken || '').trim();
  if (!url || !anonKey || !cleanToken) return null;

  return createClient(url, anonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${cleanToken}`,
      },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
