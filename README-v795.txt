xmmai-v795 overlay for github.com/app-xmmai/xmmai (copy over repo, keep paths, commit)

1. Gray line gone: dark page color was #101010 next to the black home screen; now one black everywhere.
2. Old model dialog is back (the dark #xmswm style card). The top pill button is unchanged, only its dialog.
3. Search chats dialog: blurred background and glass card.
4. Search input removed from the sidebar (Search chats button/dialog stays).
5. Voice mode: same style as the new chat home (black, ring icon, XLLM by XMM AI line, grey text, pill buttons). The circle no longer stretches or moves.
- New: chat/v795.css, chat/v795.js. Changed: chat/index.html (1 tag pair after v790).
- Supabase untouched. To undo: delete v795 files and the v795 tags in chat/index.html.
