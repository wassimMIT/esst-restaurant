/* Browser-safe Supabase configuration. Never use a service_role or secret key here. */
window.ESST_SUPABASE_URL = "https://zjmcsetvflfsuahqdxkt.supabase.co";
window.ESST_SUPABASE_ANON_KEY = "sb_publishable_6Ja4Ir86usifrgwufxefwA_pIF_vNnb";
window.esstSupabase = window.ESST_SUPABASE_URL.startsWith("https://") && (window.ESST_SUPABASE_ANON_KEY.startsWith("eyJ") || window.ESST_SUPABASE_ANON_KEY.startsWith("sb_publishable_"))
 ? window.supabase.createClient(window.ESST_SUPABASE_URL,window.ESST_SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})
 : null;
