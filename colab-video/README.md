# Free Colab video backend (LTX-Video on a T4)

**Read first:** free-tier Colab does not allow web services or driving a notebook from a web UI
(https://research.google.com/colaboratory/faq.html). Using the tunnel server can end your session
or limit your account. Batch mode (below) stays inside the notebook.

## Run
1. Open https://colab.research.google.com > New notebook.
2. Runtime > Change runtime type > T4 GPU > Save.
3. Paste all of `colab_server.py` into one cell and press Play.
4. Wait for `YOUR API URL` (the first run downloads many GB, so it takes several minutes).
5. Open `video.html`, paste the URL and your API key, type a prompt, press "Make video".

## After a disconnect or daily limit
Runtime > Disconnect and delete runtime, reconnect to a T4, press Play again, paste the NEW URL.
If Colab says no GPU is available, wait (often until the next day). Download videos you want to
keep: they are erased with the runtime.

## Batch mode (no tunnel needed by the videos)
Run in a second cell:

    prompts = ["first video description", "second video description"]
    from google.colab import files
    for p in prompts:
        files.download(render(p))

For a batch-only notebook, delete everything in the first cell from `jobs, todo = ` downward.
