import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/supabase';

const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const rawKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  '';

export const isSupabaseConfigured = Boolean(rawUrl && rawKey);

let cachedClient: SupabaseClient<Database> | null = null;

export function createHybridSupabaseClient(
  url: string,
  key: string,
): SupabaseClient<Database> | null {
  const cleanUrl = url.trim();
  const cleanKey = key.trim();
  if (!cleanUrl || !cleanKey) {
    return null;
  }

  // Provide a minimal stub constructor when running on Node < 22 without native WebSocket
  // so importing or instantiating the client in Vitest/SSR does not throw at setup time.
  const hasNativeWebSocket = typeof globalThis.WebSocket === 'function';
  const fallbackTransport = class UnavailableWebSocket {
    close() {}
    send() {}
  } as unknown as typeof WebSocket;

  return createClient<Database>(cleanUrl, cleanKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: typeof window !== 'undefined',
    },
    ...(hasNativeWebSocket ? {} : { realtime: { transport: fallbackTransport } }),
  });
}

export function getSupabaseConfigStatus(): {
  configured: boolean;
  url?: string;
} {
  return isSupabaseConfigured ? { configured: true, url: rawUrl } : { configured: false };
}

export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createHybridSupabaseClient(rawUrl, rawKey);
  }
  return cachedClient;
}
