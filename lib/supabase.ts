import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://hhsshssvbnfywmtadulg.supabase.co";
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_B2j7hxW-pDRn3X-L2TDCWQ_5W2EPXDH";

export const supabase = createClient(supabaseUrl, supabaseKey);
