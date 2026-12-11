xmmai-842 (lean rebuild). Unzip over the repo root, commit. It adds ONE folder; nothing existing is touched.
Open it at  /xmmai-842/   (e.g. https://www.xmm-ai.com/xmmai-842/)

- Single 16 KB file, 1 request (the old /chat page loads 49 CSS + 47 JS files, ~950 KB, 100+ requests).
- Top-left: sidebar + new chat in ONE pill. Log in button top-right.
- Log in is a centered popup (dimmed page behind, quick pop-in).
- GitHub / Google open a popup window on the FIRST tap (no Terms checkbox gate - that gate was why taps did nothing).
- Same Supabase login (xmm-auth) and same session key, so you stay signed in across /chat/ and /xmmai-842/.
- Chat uses your Cloudflare worker, streams the reply. Chats are saved on the device only (no cloud sync yet).
- Not included yet: models menu, voice, image/boxes/code tools, cloud chat sync.
