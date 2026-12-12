XMM AI v800 - Agent Mode (separate feature). Copy over repo root, keep paths, commit. Supabase untouched.

Chat (desktop only, 900px+)
- Agent switch beside the input. Not installed -> install screen with Firefox download button + steps. Connected -> switch turns on, green "Agent Mode active" banner with Stop.
- While on, sending a message runs the agent loop; steps + final answer appear in the normal chat.
- Normal chats know the extension state (installed / disconnected / missing) and point users to the switch.
- chat/agent.js, chat/agent.css (new). chat/term.js: XMM_T2.agent hooks + system hint. chat/index.html: tags.

Extensions (extensions/firefox; zip in /downloads/)
- downloads/xmmai-agent-firefox.xpi (signed by Mozilla)
- Popup: type a task without switching tabs (opens xllm in a background tab if needed), Stop button, live log.
- Actions: open, search (DuckDuckGo html), tabs list/switch/close, read, click, type, press, scroll, wait. DOM based, no screenshots; the AI only gets page text + numbered elements.
- Security: bridge only talks to https://xllm.xmm-ai.com (same-origin messages); background rejects anything else. Host permission asked per site (own window, on demand). Confirmations (purchase/submit/account-type clicks, typing+Enter, form submit) are shown in an extension window, not the page. Passwords/card/code fields are never typed or read: user fills them in, then Continue. Login pages pause automatically until the user continues. Stop button in chat, popup.
- Firefox: zip loads via about:debugging (temporary). Permanent install needs signing at addons.mozilla.org.
