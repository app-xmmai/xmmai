XMM AI v1054
- Code Mode: fixes HTTP 413 (request too large) on Groq models. Each model now gets a size budget (Groq 9k chars of project + 3.5k reply tokens, others 70k/8k). On a 413 the app sends less of the project and retries the SAME model (up to 4 times) instead of failing. History is trimmed for small budgets. <read> and retry messages respect the budget.
