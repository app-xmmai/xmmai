xmmai-v785A overlay for github.com/app-xmmai/xmmai (copy over repo, keep paths, commit)

1. Terms, Privacy and Child Safety pages rewritten to match the app (accounts incl. Google/GitHub, 7-day chat deletion, chat, search, image creation, file analysis, code builder, voice, maps, donations, downloads). Privacy + Terms keep EN/DE.
2. Voice mode: tap to start / tap again to send (holding still works), touch-action fix so the mic is not cut on phones, full-screen layer above everything.
3. Sidebar icon button: shown again on PC when the sidebar is collapsed, icon always readable in light and dark.
4. New chat button (sidebar): modern solid pill with icon; round icon in the collapsed rail.
5. 3-dot menu: smaller, now Rename chat, Share chat, Export chat, Delete chat.
- New: chat/v785.css, chat/v785.js. Changed: chat/index.html (2 tags added after v783), privacy/, terms/, child-safety/index.html.
- Supabase and its config untouched. Not tested.
- To undo UI changes: delete chat/v785.css, chat/v785.js and the v785 tags in chat/index.html.
