xmmai-v779 overlay for github.com/app-xmmai/xmmai (copy over repo, keep paths, commit)

- Username + password accounts are back. No email codes, no magic links.
  supabase/functions/xmm-auth/index.ts = username system (register, login, claim, oauth, status, addpw, changepw, delete).
  Already deployed to your Supabase project, so only commit the file.
- Loading screen, 3 seconds: icon spins, slows right down, then spins again faster. chat/load778.js + chat/load778.css, wired into chat/index.html and index.html. chat/boot.js intro shortened from 5 s to 3 s.
- Delete from the repo: supabase/migrations/003_email_codes.sql, README-v775.txt
