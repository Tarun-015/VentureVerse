# Supabase settings to change in the dashboard

1. Authentication → URL Configuration → Site URL: your production URL (for example https://ventureverse.vercel.app).
2. Authentication → URL Configuration → Redirect URLs: add `http://localhost:3000/**` and `https://YOUR-DOMAIN/**`.
3. Authentication → Email Templates → Confirm signup: change the link to
   `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`
4. Authentication → SMTP: before inviting real students, connect a provider such as Resend. The built-in mailer is rate-limited.
