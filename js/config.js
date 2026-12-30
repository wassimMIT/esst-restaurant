/* Browser-safe Supabase configuration. Never use a service_role or secret key here. */
window.ESST_SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
window.ESST_SUPABASE_ANON_KEY = "YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY";
window.esstSupabase = window.ESST_SUPABASE_URL.startsWith("https://") && (window.ESST_SUPABASE_ANON_KEY.startsWith("eyJ") || window.ESST_SUPABASE_ANON_KEY.startsWith("sb_publishable_"))
 ? window.supabase.createClient(window.ESST_SUPABASE_URL,window.ESST_SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}})
 : null;
