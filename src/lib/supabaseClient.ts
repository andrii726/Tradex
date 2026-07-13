import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Basic debug output to help diagnose missing env or network issues at runtime.
// This prints presence (not the full anon key) so logs remain reasonably safe.
try {
	// Only run in browser/dev where console is available
	if (typeof window !== 'undefined' && window?.console) {
		console.debug('Supabase client init — URL present:', !!supabaseUrl, 'Anon key present:', !!supabaseAnonKey);
	}
} catch (e) {
	// swallow silently in non-browser environments
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
