XMM AI v1047
- Code Mode projects now sync to your XMM account (files, tabs, threads, chat history). Open the same account on another device and your projects appear there.
- Last edit wins per project. Pushes ~2.5s after a change, pulls when Code Mode opens, when the tab becomes visible again, and every 45s. Deleting a project on one device removes it on the others.
- Sidebar shows the sync state (Syncing, Synced, Offline, Sync not set up).
- Different account on the same browser: local Code Mode data is cleared first, so projects never mix between accounts.
- Limits: 1.5 MB per project (old chat history is trimmed first), 50 projects per account.
- REQUIRED: run supabase/migrations/005_code_projects.sql once in the Supabase SQL editor (creates public.xmm_projects with row level security). Until then Code Mode works locally and shows "Sync not set up".
- chat/account.js now exposes XMMACC.rest and XMMACC.uid for this.
