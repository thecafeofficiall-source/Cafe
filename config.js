/* پس از ساخت پروژه Supabase، مقادیر عمومی پروژه را اینجا قرار دهید.
   anon/publishable key برای فرانت‌اند طراحی شده؛ هرگز service_role key را اینجا نگذارید. */
window.CAFE851_CONFIG = {
  SUPABASE_URL: "YOUR_SUPABASE_PROJECT_URL",
  SUPABASE_ANON_KEY: "YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY",
  STORAGE_BUCKET: "menu-images"
};
window.cafe851Client = null;
if (window.supabase && window.CAFE851_CONFIG.SUPABASE_URL.startsWith("https://") &&
    !window.CAFE851_CONFIG.SUPABASE_ANON_KEY.startsWith("YOUR_")) {
  window.cafe851Client = window.supabase.createClient(
    window.CAFE851_CONFIG.SUPABASE_URL,
    window.CAFE851_CONFIG.SUPABASE_ANON_KEY
  );
}