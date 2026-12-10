xmmai-v812: unzip over the repo root, commit. No xmmai subfolder inside the zip.
- Agent Mode removed everywhere: Agent button/pill, tabs row, install checklist, popup, extension bridge,
  agent hooks in chat/term.js (XMM_T2.agent, agentFree), landing + home pages (banner, Agent section, FAQ item).
- chat/index.html no longer loads agent.css, agent.js or v802.js. term.js cache tag bumped to v=812.
- Normal chat, Code tab, voice, images, login: untouched. Supabase untouched. WORKER.js untouched.
Changed: chat/index.html, chat/term.js, index.html, home/index.html
Optional cleanup (nothing loads these any more, safe to delete in the repo):
  chat/agent.js, chat/agent.css, chat/v802.js, downloads/xmmai-agent-firefox.xpi
