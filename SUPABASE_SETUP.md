# ESST Restaurant — Supabase setup

1. Create a Supabase project. Copy the Project URL and publishable (or legacy anon) key from Project Settings → API.
2. In `js/config.js`, replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY` with the Project URL and publishable (or legacy anon) key. Never commit an admin email/password, service-role key, or database password to the repository.
3. Run the migrations in order in the Supabase SQL Editor: `001_initial_schema.sql`, `002_menu_storage.sql`, then `003_lock_down_api_privileges.sql`. The third migration removes unnecessary direct API grants and restricts privileged functions.
4. In Supabase Authentication → Users, create an administrator test account using an email address you control and a strong password. Complete email confirmation if it is enabled. Keep the password in a password manager; do not put it in `js/script.js` or any public website file.
5. Copy that user's UUID and promote it in SQL Editor:
   ```sql
   update public.profiles set role='admin' where id='YOUR_AUTH_USER_UUID';
   ```
6. Open the GitHub Pages site, sign in with the account created in step 4, then select **Manage the menu** in the account dialog. The menu administration panel is visible only to accounts whose database profile role is `admin`.

The admin dashboard can create/delete categories and add/delete plates with photos. Photos accept JPG, PNG and WebP up to 5 MB. Menu data is stored in PostgreSQL. The `menu-photos` bucket is public for image delivery; uploads, updates and deletes require the authenticated admin role.

Never put a `service_role` or secret key in browser code. The role is read from `profiles`, not from signup metadata. PostgreSQL Row Level Security, least-privilege SQL grants and Storage policies enforce permissions. Run the pgTAP checks in `supabase/tests/003_security_privileges.test.sql` with `supabase test db` before production. GitHub Pages is static hosting; Supabase provides authentication, database and photo storage.
