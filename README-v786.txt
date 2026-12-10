xmmai-v786 overlay for github.com/app-xmmai/xmmai (copy over repo, keep paths, commit)

1. Sidebar circle button: the icon was missing (empty circle). Cause: v783 replaced the icon with an svg that has no width/height, and inside the centred grid it collapsed to 0x0. Now the icon is always 22x22 and visible (open sidebar, collapsed rail, phone).
2. Voice mode: the timer (0:00) at the top is removed.
- New: chat/v786.css, chat/v786.js. Changed: chat/index.html (2 tags added after v785).
- Supabase and its config untouched.
- To undo: delete chat/v786.css, chat/v786.js and the v786 tags in chat/index.html.
