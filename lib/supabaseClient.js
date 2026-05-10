import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let supabase;

if (!supabaseUrl || !supabaseAnonKey) {
  if (typeof window !== 'undefined') {
    console.error('Missing environment variables: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. See README.md for setup instructions.');
  }
  supabase = {
    from: () => ({ select: async () => ({ data: [], error: null }), insert: async () => ({ data: null, error: null }) }),
    channel: () => ({ on: () => {}, subscribe: () => ({}), unsubscribe: () => {} }),
    removeChannel: () => {}
  };
} else {
  supabase = createClient(supabaseUrl, supabaseAnonKey);
}

export { supabase };
