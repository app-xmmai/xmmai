xmmai-v775 overlay for github.com/app-xmmai/xmmai (copy over repo, keep paths, commit)

NEW: email codes (Supabase email OTP) instead of usernames. No login links, codes only.
- Create account: email -> code -> choose password.
- Log in: email + password. "Forgot password?" -> code -> new password. "Email me a code instead" = log in with just a code.
- Old username accounts: log in with the old username + password once, then a screen forces "Move your account to email":
  email -> code -> password. Same account id, chats and name are kept. No new username accounts can be made.
- Un-migrated username accounts are deleted (chats too) after a deadline: 30 days after migration 003 runs.
  Change it: update xmm_private.secrets set v = '2027-02-01T00:00:00Z' where k = 'legacy_deadline';

Files
- chat/account.js (+ chat/index.html cache v=775): new login screens, forgot password, forced migrate screen
- supabase/functions/xmm-auth/index.ts: actions sendcode, verifycode, login (email or old username), oauth, status, addpw, changepw, delete
- supabase/migrations/003_email_codes.sql: legacy deadline + hourly cleanup job

Deploy
1. Run supabase/migrations/003_email_codes.sql (SQL editor).
2. Deploy: supabase functions deploy xmm-auth
3. Auth -> Hooks: Send Email hook must be OFF. The old supabase/functions/send-email refused all mail, so delete that function too
   (supabase functions delete send-email) and remove the folder from the repo.
4. Auth -> Email Templates: the "Magic Link" template (used for codes) must show {{ .Token }}, not {{ .ConfirmationURL }}.
5. Commit + push.
