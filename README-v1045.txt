XMM AI v1045
- Code Mode now lives at its own web address: /code/chat/NAME-ID (same style as /chat/NAME-ID). Every thread has a 10-character id; the name part follows the thread title.
- Opening Code Mode, switching threads/projects, or starting a new thread updates the URL. Reloading or sharing the link on the same device reopens that thread. Back/forward buttons move between threads; Back to XMM AI returns to /chat/.
- Browser only: the installed app (standalone PWA) keeps its URL unchanged.
- vercel.json: rewrites /code, /code/ and /code/chat/NAME-ID to the chat app; www.xmm-ai.com/code/* redirects to xllm.xmm-ai.com/code/*. _redirects updated for the same paths.
