XMM AI v1065
- Code Mode no longer codes blind: the AI is now shown the current content of the project files (attached and active file first, then the smallest files, large ones are left out and can be opened with <read/>), so its SEARCH text matches the real code.
- Edit parser is tolerant: accepts 3+ marker characters, markdown fences inside <edit>, <search>/<replace> tags and a missing closing >>>>>>> REPLACE.
- Edit matching is more forgiving: if exact and trimmed-line matching fail, indentation and blank-line differences are ignored (still must be a unique match).
- Temporary server errors (500/502/503/504/529, overloaded, network, stalled, empty reply) are retried automatically up to 3 times (2s, 5s, 9s) before showing the error card. The selected model is never switched. Nothing is retried once text has started streaming.
