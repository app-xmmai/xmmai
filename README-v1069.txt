XMM AI v1069
- NEW worker: WORKER-XMM.js (text + image + video in ONE worker). Paste it into your existing worker (xllm-api-2). Keys go in Cloudflare -> Settings -> Variables and Secrets. The list of keys is at the top of the file.
- Generated pictures and videos now carry an "XMM AI" corner tag (top-left, covers the corner). Chat (ui2.css) and the image studio (styles.css).
- "Free community servers" is no longer shown anywhere while generating. Messages are now just "Drawing your picture..." / "Making your video...".
- API switch: Settings -> App -> "Images and video: Use API". On = your worker is tried first (/image, /video), the old servers are only the backup. Off = old behaviour. Remembered per browser.
- Video: needs a paid key on the worker (Gemini Veo with billing, fal.ai, or Replicate). Without one the app falls back to the old servers, which often fail.
- config.js: new GEN_API (empty = same worker as LLM_API).
