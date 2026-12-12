xmmai-v761 overlay for github.com/app-xmmai/xmmai (copy over repo, keep paths, commit; Vercel deploys)
supabase/functions/xmm-auth/index.ts MUST be redeployed: supabase functions deploy xmm-auth
 - Google/GitHub login now creates the account right away (provider name as username, NO password)
 - Settings > Account > Password: "Add password" (Google/GitHub users, only shown that way if none set) / "Change password"
chat/account.js  new login = Claude-style (Google, GitHub, OR, username -> password); password modal; profile picture fetch
chat/term.js     captures thinking + search/site steps from the stream, saves them with the answer; a link in your message auto-uses web browse
chat/v761.js/css Kimi-style sidebar (Donate back, profile at bottom, About/Contact/Privacy/Terms), tap-to-open Thinking panel, composer buttons fixed size
chat/v678.js     Password row in Settings
