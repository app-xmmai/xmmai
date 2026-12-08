# AMROK Messenger - XMMAI Cloud (served at /messenger)
Supabase: run sql/1-schema.sql, then sql/2-daily-cleanup.sql. Auth > Email: turn "Confirm email" OFF.
Put your Project URL + PUBLISHABLE key in config.js (never the service_role key). Register the username "xmm" FIRST: it gets the blue check and owner check.
Username + password accounts (no email, no password recovery). End-to-end encrypted (ECDH P-256 + AES-GCM) in private chats, groups and channels.
Server keeps: short-lived delivery queue (3 days, deleted when collected) and an encrypted copy of the 10 newest messages per chat (text only), purged daily.
(c) 2026 XMMAI Cloud. All rights reserved. Made by Mohammad Yasin Abyat (XMM Bayat) - https://xmm-ai.com
