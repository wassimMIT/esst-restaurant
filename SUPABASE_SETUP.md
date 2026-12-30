# ESST Restaurant — Supabase setup

1. Create a Supabase project. Copy the Project URL and publishable (or legacy anon) key from Project Settings → API.
2. In `index.html`, replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY` in the Supabase browser configuration block.
3. Run `supabase/migrations/001_initial_schema.sql`, then `supabase/migrations/002_menu_storage.sql` in the Supabase SQL Editor.
4. In Supabase Authentication → Users, create the administrator account with the email/password you want.
5. Copy that user's UUID and promote it in SQL Editor:
   ```sql
   update public.profiles set role='admin' where id='YOUR_AUTH_USER_UUID';
   ```
6. Open the GitHub Pages site, sign in, then select **Manage the menu** in the account dialog.

The admin dashboard can create/delete categories and add/delete plates with photos. Photos accept JPG, PNG and WebP up to 5 MB. Menu data is stored in PostgreSQL. The `menu-photos` bucket is public for image delivery; uploads, updates and deletes require the authenticated admin role.

Never put a `service_role` or secret key in browser code. The role is read from `profiles`, not from signup metadata. PostgreSQL Row Level Security and Storage policies enforce permissions. GitHub Pages is static hosting; Supabase provides authentication, database and photo storage.
