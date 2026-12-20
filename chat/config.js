// Public settings. No API key here: GEMINI_API_KEY lives only in the Cloudflare Worker (wrangler secret put GEMINI_API_KEY).
window.XMM_CONFIG = {
  // Your Cloudflare Worker URL (WORKER.js). Chat, images, voice and weather all go through it.
  API_PROXY: "https://xllm-api-2.xbm-bayat.workers.dev",

  // Optional: free Hugging Face token (huggingface.co/settings/tokens, type "Read", starts with hf_).
  HF_TOKEN: "",

  // Keyless community image generators for the header picture of every box (quiz, recipe, compare...).
  IMG_AI: [
    { name: "FLUX Space", type: "gradio", base: "https://black-forest-labs-flux-1-schnell.hf.space", fn: "infer" },
    { name: "ZSky",       type: "post",   url: "https://api.zsky.ai/v1/generate" }
  ],

  // Chat is Gemini only (no third-party fallback servers).
  FREE_AI: [],
  BOX_MIN_TPM: 8000,
  FALLBACK_MODELS: [],

  // Free-tier Gemini models: gemini-helium (default, fast) and gemini-hydrogen.
  TEXT_MODEL: "gemini-helium",
  FAST_MODEL: "gemini-helium",
  SMART_MODEL: "gemini-hydrogen",
  SEARCH_MODEL: "gemini-helium",
  VISION_MODEL: "gemini-helium"
};
