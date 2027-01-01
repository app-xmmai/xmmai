# copies the landing page and its art into the APK assets (offline first-run screen)
import re, shutil, sys, pathlib
root, out = pathlib.Path(__file__).resolve().parent.parent, pathlib.Path(sys.argv[1]) / 'welcome'
out.mkdir(parents=True)
h = (root / 'index.html').read_text()
h = re.sub(r'<script>try\{if\(localStorage.*?</script>', '', h, flags=re.S).replace('<html lang="en">', '<html lang="en" class="app">')
for src in sorted(set(re.findall(r'src="(/[^"]+)"', h))):
    f = src.split('?')[0].lstrip('/'); name = pathlib.Path(f).name
    shutil.copy(root / f, out / name); h = h.replace(src, name)
h = re.sub(r'href="/(?!/)', 'href="https://www.xmm-ai.com/', h).replace(' loading="lazy"', '')
(out / 'index.html').write_text(h)
