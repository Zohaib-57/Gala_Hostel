import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/types/supabase";

let supabaseUrl = "";
let supabaseAnonKey = "";

if (typeof window !== "undefined") {
  supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_KEY || "";
} else {
  supabaseUrl =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    "";
  supabaseAnonKey =
    process.env.SUPABASE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_KEY ||
    "";
}

if (!supabaseUrl) {
  supabaseUrl = "https://placeholder-project.supabase.co";
}
if (!supabaseAnonKey) {
  supabaseAnonKey = "placeholder-key";
}

export const supabase = createBrowserClient<Database>(
  supabaseUrl,
  supabaseAnonKey,
);
