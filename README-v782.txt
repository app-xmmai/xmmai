xmmai-v782 overlay for github.com/app-xmmai/xmmai (copy over repo, keep paths, commit)

- Login: new two-panel card like the screenshot (art on the left, XLLM wordmark, username + password, "Log in", OR, Continue with Google, Continue with GitHub, "Create account" switch, agree box). Own artwork (animated dotted ring), no Kimi logo or art. chat/account.js only.
- Brand is written XLLM everywhere (login, top pill, placeholder, sidebar header).
- PC now has the same top bar as the phone: model pill "XLLM 7.0" (menu with models, Thinking, Web search) + new chat + "..." (export / delete chat). One row of chips only. chat/v781.css, chat/v781.js, chat/ui779.js.
- Models: XLLM Pro 7.0, XLLM Pro Lite 7.0, XLLM 7.0 (default), XLLM 7.0 Lite. chat/term.js. Old saved choices are mapped (fast 7.0 -> 7.0, fast lite 7.0 -> 7.0 Lite). Label maps updated in chat/model.js, chat/v760.js, chat/v768.js.
- "New models!" popup removed (chat/v685.js, hidden in v782.css too).
- chat/index.html: v781.css + v781.js added, cache versions bumped.
- To undo: restore the previous copies of these files from git.
