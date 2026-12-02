import { createClient } from '@supabase/supabase-js';

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL  || '';
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Will be a valid client once .env is filled in.
// Falls back gracefully — all db calls are wrapped in try/catch so the app
// keeps working in guest/offline mode when env is missing.
export const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

export const isSupabaseReady = () => !!supabase;
