XMM AI v1049
- Code Mode: the AI can edit any file of any size. New EDIT format (SEARCH/REPLACE) changes part of a file without rewriting it, so big files no longer get cut off. Whitespace/line-ending differences are tolerated.
- Edits are checked after they are applied. If one cannot be applied (text not found, reply cut off, binary file) the card says "Not applied" with the reason and the AI automatically retries with the current file content (up to 3 times).
- The AI can ask to read files that were too large to show (<read path/>); they are sent automatically.
- Edits always land on the project they were made for, even if you switch projects while it works.
