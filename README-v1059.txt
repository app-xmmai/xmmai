XMM AI v1059
- Errors now show a card (Error <number>) with "Try again later, or switch to another model. If you're on Gemini, switch to Groq and try again." instead of plain/odd text. Works in normal chat (with a Try again button) and in Code Mode. Error messages are not sent back to the model as history.
- Code Mode now uses the same budgets as normal chat: bigger context (Gemini 60k chars, Groq 20k) and bigger replies (Gemini 16k tokens, Groq 6.5k), 6000-token reply cap removed from its rules.
- Code Mode 30 second cooldown after each reply: input is locked and shows "I'm broke so I needed to add this limit." Remembered across reloads.
