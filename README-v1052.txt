XMM AI v1052
- Code Mode: only the model you pick is ever used. A 503/429/5xx or stalled stream is retried on the same model (5 retries with growing waits, shown in chat) and never falls back to another model. If it still fails the chat says so and you choose another model yourself.
