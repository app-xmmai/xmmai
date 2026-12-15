XMM AI v1053
- Code Mode: errors now show the real reason from the server (which model failed and with what status) instead of only "overloaded".
- The Effort dropdown is now actually sent (it was ignored and always "high"); default is now medium. High effort + a big project made models slow to answer.
- Smaller project context sent to the model (70k chars instead of 120k) so fewer requests are rejected as too big/rate limited.
- WORKER-LLM3.js: new "strict" mode (xmm_strict) uses only the picked model (two tries, 70s) and returns the list of what failed ("tried") in the 503. REDEPLOY WORKER-LLM3.js to your Cloudflare worker (xllm-api-2) for the worker part to take effect. Without it the site still works, but the worker may answer with another model.
