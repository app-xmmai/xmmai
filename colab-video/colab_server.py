# Paste this whole file into ONE Google Colab cell (Runtime: T4 GPU) and press Play.
import subprocess, sys
subprocess.check_call([sys.executable, "-m", "pip", "install", "-q",
    "diffusers==0.35.2", "transformers==4.57.1", "accelerate", "sentencepiece",
    "imageio[ffmpeg]", "fastapi", "uvicorn"])
subprocess.check_call("wget -q -O cloudflared https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 && chmod +x cloudflared", shell=True)

import gc, os, queue, re, threading, time, uuid
import torch, uvicorn
from diffusers import LTXPipeline
from diffusers.utils import export_to_video
from transformers import T5EncoderModel
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

API_KEY = "my-secret-key"                # change this to your own long password
WIDTH, HEIGHT = 512, 320                 # multiples of 32
FRAMES, FPS, STEPS = 193, 24, 40         # 193 / 24 = 8.04 seconds
os.makedirs("videos", exist_ok=True)

assert torch.cuda.is_available(), "No GPU: Runtime > Change runtime type > T4 GPU"
# The smaller bf16 copy of the text encoder avoids running out of normal RAM
text_encoder = T5EncoderModel.from_pretrained("city96/t5-v1_1-xxl-encoder-bf16", torch_dtype=torch.bfloat16)
pipe = LTXPipeline.from_pretrained("Lightricks/LTX-Video", text_encoder=text_encoder, torch_dtype=torch.bfloat16)
pipe.enable_model_cpu_offload()
pipe.vae.enable_slicing()
pipe.vae.enable_tiling()

def render(prompt, name=None):
    """Makes one video and returns its file path."""
    name = name or uuid.uuid4().hex
    frames = pipe(prompt=prompt,
                  negative_prompt="worst quality, inconsistent motion, blurry, jittery, distorted",
                  width=WIDTH, height=HEIGHT, num_frames=FRAMES,
                  num_inference_steps=STEPS).frames[0]
    path = f"videos/{name}.mp4"
    export_to_video(frames, path, fps=FPS)
    return path

jobs, todo = {}, queue.Queue()

def worker():                            # one video at a time
    while True:
        job_id, prompt = todo.get()
        jobs[job_id]["status"] = "processing"
        try:
            render(prompt, job_id)
            jobs[job_id].update(status="done", video_url=f"/videos/{job_id}.mp4")
        except Exception as e:
            jobs[job_id].update(status="error", error=str(e)[:300])
        finally:
            gc.collect()
            torch.cuda.empty_cache()

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

def check(key):
    if key != API_KEY:
        raise HTTPException(401, "Wrong API key")

class Request(BaseModel):
    prompt: str

@app.get("/health")
def health():
    return {"status": "online"}

@app.post("/generate")
def generate(req: Request, x_api_key: str = Header(None)):
    check(x_api_key)
    if not req.prompt.strip():
        raise HTTPException(400, "Prompt is empty")
    job_id = uuid.uuid4().hex
    jobs[job_id] = {"status": "queued", "video_url": None, "error": None}
    todo.put((job_id, req.prompt))
    return {"job_id": job_id}

@app.get("/status/{job_id}")
def status(job_id: str, x_api_key: str = Header(None)):
    check(x_api_key)
    if job_id not in jobs:
        raise HTTPException(404, "Job not found (was Colab restarted?)")
    return jobs[job_id]

app.mount("/videos", StaticFiles(directory="videos"), name="videos")

threading.Thread(target=worker, daemon=True).start()
server = uvicorn.Server(uvicorn.Config(app, host="0.0.0.0", port=8000, log_level="warning"))
threading.Thread(target=server.run, daemon=True).start()

tunnel = subprocess.Popen(["./cloudflared", "tunnel", "--url", "http://localhost:8000"],
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
url = None
for line in tunnel.stdout:
    found = re.search(r"https://(?!api\.)[a-z0-9-]+\.trycloudflare\.com", line)
    if found:
        url = found.group(0)
        break
assert url, "Tunnel failed: restart the session and run again"
threading.Thread(target=lambda: [None for _ in tunnel.stdout], daemon=True).start()
print("\n" + "=" * 70 + f"\n\n   YOUR API URL:  {url}\n\n" + "=" * 70)
