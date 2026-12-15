# Instructions for Claude (read this first, every session)

This file applies to every Claude session working on this repo, no matter which Claude account is in use.

## Git identity (required)

Before making any commit, set the identity for this repo:

```
git config user.name "Claude"
git config user.email "noreply@anthropic.com"
```

- Commits must be authored as **Claude <noreply@anthropic.com>** (or as the `app-xmmai` account).
- Never author commits as `xmmai@users.noreply.github.com` or "XMM AI", and never use the personal identity of whichever Claude account is logged in.
- Check with `git config user.name && git config user.email` before committing. If it shows anything else, fix it first.
- Do not rewrite or force-push existing history to change old authors unless the owner explicitly asks.

## Who may commit

Only Claude and the `app-xmmai` account commit to this repo. Do not add other collaborators, and do not accept or merge changes from other accounts without the owner's approval.

## Secrets

Never write GitHub tokens, API keys or passwords into files, commit messages or code in this repo. If a token is pasted in chat, tell the owner to revoke it.
