import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

// This client should only be used in Server Components or API routes
const createServerSupabaseClient = () => {
  const supabaseUrl =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    "https://placeholder-project.supabase.co";
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_KEY ||
    "placeholder-key";

  return createClient<Database>(supabaseUrl, supabaseKey);
};

export const supabase = createServerSupabaseClient();
