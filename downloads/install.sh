#!/bin/sh
# XMM AI terminal installer: installs to ~/.local/bin/xmm (no sudo)
set -e
command -v python3 >/dev/null || { echo "Please install python3 first."; exit 1; }
mkdir -p "$HOME/.local/bin"
curl -fsSL https://www.xmm-ai.com/downloads/xmm -o "$HOME/.local/bin/xmm.tmp"
chmod +x "$HOME/.local/bin/xmm.tmp"
mv "$HOME/.local/bin/xmm.tmp" "$HOME/.local/bin/xmm"
case ":$PATH:" in
*":$HOME/.local/bin:"*) echo "Done. Type: xmm";;
*) echo "Done. Run: ~/.local/bin/xmm (or add ~/.local/bin to your PATH)";;
esac
