import { createClient } from '@supabase/supabase-js';

// Read raw env values
const rawSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const rawSupabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const rawSupabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Helper: basic URL validation
const isValidUrl = (v: string | undefined | null) => {
  if (!v) return false;
  return v.startsWith('http://') || v.startsWith('https://');
};

// Normalize values
const supabaseUrl = rawSupabaseUrl ? rawSupabaseUrl : undefined;
const supabaseAnonKey = rawSupabaseAnonKey ? rawSupabaseAnonKey : undefined;
const supabaseServiceKey = rawSupabaseServiceKey ? rawSupabaseServiceKey : undefined;

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Supabase configuration error:', {
    NEXT_PUBLIC_SUPABASE_URL: !supabaseUrl ? 'MISSING' : isValidUrl(supabaseUrl) ? 'SET' : 'INVALID FORMAT',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: !!supabaseAnonKey ? 'SET' : 'MISSING',
  });
  throw new Error(!supabaseUrl ? `Invalid supabaseUrl: ${rawSupabaseUrl}. Must be a valid HTTP or HTTPS URL.` : 'Required Supabase environment variables are missing');
}

console.log('✅ Supabase configuration validated:', { 
  url: supabaseUrl,
  hasAnonKey: !!supabaseAnonKey,
  hasServiceKey: !!supabaseServiceKey
});

// Client for regular operations (with RLS)
export const supabase = createClient(supabaseUrl, supabaseAnonKey as string, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// Admin client for server-side operations (bypasses RLS)
export const supabaseAdmin = supabaseServiceKey ? createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
}) : null;

// For compatibility with existing code, export common Supabase functions
export const auth = supabase.auth;
export const db = supabase; // Will be used for database operations
export const storage = supabase.storage;

export default supabase;