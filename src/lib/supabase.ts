import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

// Check if keys exist and ignore the old broken supabase project ID if the user hasn't updated it yet
const isOldBrokenProject = supabaseUrl?.includes('okkehdkuxqmoynnivlkt');
export const hasSupabaseKeys = Boolean(supabaseUrl && supabaseAnonKey && !isOldBrokenProject);

// Initialize with valid keys, or export a mocked/fake client that doesn't trigger network calls
export const supabase = hasSupabaseKeys 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storageKey: 'cuddlehub-auth', // Custom key to avoid stale locks from old broken configs
        persistSession: true,
      }
    }) 
  : createClient('https://placeholder.supabase.co', 'placeholder', {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    });
