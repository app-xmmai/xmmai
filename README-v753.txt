xmmai-v753 — overlay for github.com/app-xmmai/xmmai (copy these files over the repo, keep paths, commit, Vercel deploys)
 chat/index.html  title, xLLM by XMM AI lockup (top + sidebar), sidebar footer (Donate/About/Contact/Privacy/Terms), page footer, loads v753.css/js
 chat/term.js     hero (neutral "What can I do for you?" / "..., {name}?", never "xmm"), 3 CTAs, "Try:" placeholder, Fast/Balanced/Quality, system prompt = xLLM by XMM AI, stream hook for real search/browse steps
 chat/model.js    Fast / Balanced / Quality labels (internal model ids unchanged)
 chat/account.js  login/signup remade (username + password kept, GitHub/Google kept)
 chat/v753.css/js new styling, rotating examples, real progress steps
Real progress shows when the search button is ON (Groq compound reports each search + page visit). Undo: delete v753.css/js + their 2 tags.
