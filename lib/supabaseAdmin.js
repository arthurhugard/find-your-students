import { createClient } from '@supabase/supabase-js';

// Service-role client: only ever used in API routes (server side),
// never imported into a client component.
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);
